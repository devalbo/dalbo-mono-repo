import { AGENT_A, freshFolder, running } from "#tests/helpers/evoluFolder.ts";
import { DALBO_EVOLU, openEvoluStore } from "#src/evoluStore.ts";
import { type IncomingMessage, createServer as createHttpServer } from "node:http";
import { type RelayAddress, realClock, relayAddressSchema } from "dalbo-facts";
import { type Server, createServer } from "node:net";
import { describe, expect, it } from "vitest";
import type { Duplex } from "node:stream";
import { RelaySlow } from "#src/syncing/waitFor.ts";
import { createHash } from "node:crypto";
import { wsAt } from "dalbo-facts/shared-test";

/** A relay reached that says nothing, and one not reached: what an Evolu store does as it opens. */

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

const openedOn = (at: RelayAddress) =>
  openEvoluStore(DALBO_EVOLU, {
    folder: freshFolder(),
    author: AGENT_A,
    relay: at,
    clock: realClock,
    running,
    syncWaitMs: 300,
  });

describe("a relay silent past the wait (slice-022a, A17)", () => {
  it("refuses to open when the relay's connection is open and it says nothing", async () => {
    // Arrange
    const silent = await silentRelay();

    // Act, Assert
    try {
      await expect(openedOn(silent.relay)).rejects.toThrow(RelaySlow);
    } finally {
      silent.close();
    }
  });

  it("goes on when the connection is still being made: a relay not reached", async () => {
    // Arrange
    // A server that takes the connection and never opens the WebSocket: as packets dropped are.
    const hanging = await listening(createServer());

    // Act, Assert
    try {
      const store = await openedOn(hanging.relay);
      expect(await store.list("sliceAdded")).toEqual([]);
      await store[Symbol.asyncDispose]();
    } finally {
      hanging.close();
    }
  });
});
