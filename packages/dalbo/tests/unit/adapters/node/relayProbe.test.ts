import { createServer, type Socket } from "node:net";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { tempFolder } from "dalbo-vitest-preset";
import { relayAnswers } from "../../../../src/adapters/node/relayProbe.ts";
import { factsOver } from "../../../../src/adapters/facts.ts";
import { startRelay } from "../../../../src/facts/evoluRelay.ts";
import { relayAddressSchema, relayFolderSchema } from "../../../../src/facts/relayAddress.ts";
import { NO_RELAY, wsAt } from "../../../helpers/parts.ts";
import { SAID_NOTHING } from "../../../helpers/storeFiles.ts";

/**
 * Whether a relay answers at an address (slice-012f, answer 57): the migration's guard asks it, and refuses a store
 * that would sync. A relay served answers; a port nothing serves, and one that takes the connection and says nothing,
 * don't.
 */

/** A TCP server that takes connections and never answers them, as a hung relay would. */
const silent = async (): Promise<{ readonly port: number; readonly stop: () => Promise<void> }> => {
  const held: Socket[] = [];
  const server = createServer((socket) => {
    held.push(socket);
  });
  await new Promise<void>((resolve) => {
    server.listen(0, "127.0.0.1", resolve);
  });
  const address = server.address();
  const port = typeof address === "object" && address !== null ? address.port : 0;
  const stop = () =>
    new Promise<void>((resolve) => {
      for (const socket of held) socket.destroy();
      server.close(() => {
        resolve();
      });
    });
  return { port, stop };
};

describe("relayAnswers", () => {
  it("is true where a relay is served", async () => {
    const relay = await startRelay(
      relayFolderSchema.parse(join(tempFolder("dalbo-probe-"), "dalbo-db-relay")),
      0,
    );
    expect(await relayAnswers(relay.address)).toBe(true);
    await relay.stop();
  });

  it("is false where nothing is served", async () => {
    expect(await relayAnswers(NO_RELAY)).toBe(false);
  });

  it("is false where the connection is taken and nothing answers, past the wait", async () => {
    const { port, stop } = await silent();
    const address = relayAddressSchema.parse(wsAt(`127.0.0.1:${String(port)}/`));
    expect(await relayAnswers(address, 50)).toBe(false);
    await stop();
  });

  it("is the facts port's, through its Node adapter", async () => {
    const stopper = { once: () => {} };
    expect(await factsOver(stopper, SAID_NOTHING).relayAnswers(NO_RELAY)).toBe(false);
  });
});
