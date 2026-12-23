import { chmod, mkdir, readdir, stat } from "node:fs/promises";
import { createHash } from "node:crypto";
import { createServer as createHttpServer, type IncomingMessage } from "node:http";
import { createServer, type Server } from "node:net";
import type { Duplex } from "node:stream";
import { join } from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import {
  DALBO_EVOLU,
  type EvoluFolder,
  evoluFolderSchema,
  openEvoluStore,
} from "../../../../src/facts/evoluStore.ts";
import {
  type RelayAddress,
  relayAddressSchema,
  relayFolderSchema,
  type RunningRelay,
} from "../../../../src/facts/relayAddress.ts";
import { startRelay } from "../../../../src/facts/evolu/evoluRelay.ts";
import { agentSchema } from "../../../../src/facts/sliceSchema.ts";
import { STORE_FILES } from "../../../../src/facts/storeWhere.ts";
import { RelaySlow } from "../../../../src/facts/evolu/waitFor.ts";
import { kindsContract } from "../../../helpers/kindsContract.ts";
import { sliceAddedFact } from "../../../helpers/sliceFacts.ts";
import { tempFolder } from "dalbo-vitest-preset";
import { wsAt } from "../../../helpers/parts.ts";
import { nodeProcesses } from "../../../../src/adapters/node.ts";
import { realClock } from "../../../../src/facts/basics/clock.ts";

const freshFolder = (): Promise<EvoluFolder> =>
  Promise.resolve(evoluFolderSchema.parse(join(tempFolder("dalbo-evolu-"), STORE_FILES.evolu)));

const AGENT_A = agentSchema.parse("agent-a");
const AGENT_B = agentSchema.parse("agent-b");
/** Nothing listens on port 9 (discard), so a store there is a store without a relay. */
const NO_RELAY = relayAddressSchema.parse(wsAt("localhost:9/"));

const relay: { running?: RunningRelay } = {};
beforeAll(async () => {
  relay.running = await startRelay(
    relayFolderSchema.parse(join(tempFolder("dalbo-relay-"), STORE_FILES.relay)),
    0,
  );
});
afterAll(async () => {
  await relay.running?.stop();
});

const relayAddress = (): RelayAddress => relay.running?.address ?? NO_RELAY;

kindsContract("evolu", async () => {
  const folder = await freshFolder();
  return (author, lists) =>
    openEvoluStore(
      { ...DALBO_EVOLU, lists },
      { folder, author, relay: relayAddress(), clock: realClock, running: nodeProcesses.running },
    );
});

describe("the evolu store's folder", () => {
  it("keeps each author's secret readable by this user only", async () => {
    const folder = await freshFolder();
    await (
      await openEvoluStore(DALBO_EVOLU, {
        folder,
        author: AGENT_A,
        relay: relayAddress(),
        clock: realClock,
        running: nodeProcesses.running,
      })
    )[Symbol.asyncDispose]();
    expect((await stat(join(folder, "authors", "agent-a.secret"))).mode & 0o777).toBe(0o600);
    expect((await stat(join(folder, "group.secret"))).mode & 0o777).toBe(0o600);
  });

  it("names each author's database after dalbo's", async () => {
    const folder = await freshFolder();
    await (
      await openEvoluStore(DALBO_EVOLU, {
        folder,
        author: AGENT_A,
        relay: relayAddress(),
        clock: realClock,
        running: nodeProcesses.running,
      })
    )[Symbol.asyncDispose]();
    // Evolu adds the author's owner id to the name.
    expect((await readdir(folder)).filter((name) => name.endsWith(".db"))).toEqual([
      expect.stringMatching(/^dalbo-db-agent-a-[\w-]{22}\.db$/u),
    ]);
  });

  it("fails when it can't keep a secret", async () => {
    const folder = await freshFolder();
    await mkdir(join(folder, "authors"), { recursive: true });
    await chmod(join(folder, "authors"), 0o500);
    await expect(
      openEvoluStore(DALBO_EVOLU, {
        folder,
        author: AGENT_A,
        relay: relayAddress(),
        clock: realClock,
        running: nodeProcesses.running,
      }),
    ).rejects.toThrow(/EACCES/u);
    await chmod(join(folder, "authors"), 0o700);
  });
});

describe("the evolu store's exclusive, alone", () => {
  it("runs the body and gives what it gives: the wait for others is the folder's lock, put round it", async () => {
    await using store = await openEvoluStore(DALBO_EVOLU, {
      folder: await freshFolder(),
      author: AGENT_A,
      relay: relayAddress(),
      clock: realClock,
      running: nodeProcesses.running,
    });
    expect(await store.exclusive(() => Promise.resolve("done"))).toBe("done");
  });
});

describe("the evolu store's syncing", () => {
  it("writes without a relay, and the facts sync once one answers", async () => {
    const folder = await freshFolder();
    const offline = await openEvoluStore(DALBO_EVOLU, {
      folder,
      author: AGENT_A,
      relay: NO_RELAY,
      clock: realClock,
      running: nodeProcesses.running,
      syncWaitMs: 200,
    });
    expect(await offline.write([sliceAddedFact()])).toMatchObject({ written: 1, skipped: 0 });
    await offline[Symbol.asyncDispose]();
    await (
      await openEvoluStore(DALBO_EVOLU, {
        folder,
        author: AGENT_A,
        relay: relayAddress(),
        clock: realClock,
        running: nodeProcesses.running,
      })
    )[Symbol.asyncDispose]();
    const other = await openEvoluStore(DALBO_EVOLU, {
      folder,
      author: AGENT_B,
      relay: relayAddress(),
      clock: realClock,
      running: nodeProcesses.running,
    });
    expect(await other.list("sliceAdded")).toHaveLength(1);
    await other[Symbol.asyncDispose]();
  });

  it("goes back to the folder it was opened from", async () => {
    const before = process.cwd();
    await (
      await openEvoluStore(DALBO_EVOLU, {
        folder: await freshFolder(),
        author: AGENT_A,
        relay: relayAddress(),
        clock: realClock,
        running: nodeProcesses.running,
      })
    )[Symbol.asyncDispose]();
    expect(process.cwd()).toBe(before);
  });
});

/** Listens on a free port of this machine; its address as a relay's, and how to close it. */
const listening = async (server: Server) => {
  const sockets = new Set<Duplex>();
  server.on("connection", (socket) => {
    sockets.add(socket);
  });
  await new Promise<void>((resolve) => {
    server.listen(0, "127.0.0.1", resolve);
  });
  const address = server.address();
  if (address === null || typeof address === "string") throw new Error("no port");
  return {
    relay: relayAddressSchema.parse(wsAt(`127.0.0.1:${String(address.port)}/`)),
    close: () => {
      for (const socket of sockets) socket.destroy();
      server.close();
    },
  };
};

/** A relay that opens the WebSocket, then answers nothing: reached, and silent (cl-rp1 msg 97). */
const silentRelay = () => {
  const server = createHttpServer();
  server.on("upgrade", (request: IncomingMessage, socket: Duplex) => {
    const accept = createHash("sha1")
      .update(`${request.headers["sec-websocket-key"] ?? ""}258EAFA5-E914-47DA-95CA-C5AB0DC85B11`)
      .digest("base64");
    socket.write(
      `HTTP/1.1 101 Switching Protocols\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Accept: ${accept}\r\n\r\n`,
    );
  });
  return listening(server);
};

const openedOn = async (at: RelayAddress) =>
  openEvoluStore(DALBO_EVOLU, {
    folder: await freshFolder(),
    author: AGENT_A,
    relay: at,
    clock: realClock,
    running: nodeProcesses.running,
    syncWaitMs: 300,
  });

describe("a relay silent past the wait (slice-022a, A17)", () => {
  it("refuses to open when the relay's connection is open and it says nothing", async () => {
    const silent = await silentRelay();
    try {
      await expect(openedOn(silent.relay)).rejects.toThrow(RelaySlow);
    } finally {
      silent.close();
    }
  });

  it("goes on when the connection is still being made: a relay not reached", async () => {
    // A server that takes the connection and never opens the WebSocket: as packets dropped are.
    const hanging = await listening(createServer());
    try {
      const store = await openedOn(hanging.relay);
      expect(await store.list("sliceAdded")).toEqual([]);
      await store[Symbol.asyncDispose]();
    } finally {
      hanging.close();
    }
  });
});
