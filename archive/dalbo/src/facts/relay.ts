import { mkdir } from "node:fs/promises";
import { createRun, Name, Port } from "@evolu/common";
import { createRelay, createRelayDeps } from "@evolu/nodejs";
import "./evoluNode.ts";

/** A relay this process serves, until it's stopped. */
export interface RunningRelay {
  readonly url: string;
  readonly stop: () => Promise<void>;
}

/**
 * Serves an Evolu relay on this machine, for the authors' databases to meet through. It keeps what
 * it relays in `relay.db` in `dir`: plaintext, as Evolu's relay does, though the facts in it are
 * encrypted with the group's key. Evolu's relay takes no host, so it listens on every interface:
 * the machine's firewall decides who else can reach it.
 *
 * Port 0 takes any free port (tests); the `url` says which.
 */
export const startRelay = async (dir: string, port: number): Promise<RunningRelay> => {
  await mkdir(dir, { recursive: true });
  const previous = process.cwd();
  // Evolu's Node driver opens `<name>.db` in the working directory.
  process.chdir(dir);
  const run = createRun(createRelayDeps());
  const relay = await run.ok(
    createRelay({
      port: Port.orThrow(port),
      name: Name.orThrow("relay"),
      isOwnerWithinQuota: () => true,
    }),
  );
  process.chdir(previous);
  return {
    url: `ws://localhost:${String(relay.port)}/`,
    stop: async () => {
      await relay[Symbol.asyncDispose]();
      run[Symbol.dispose]();
    },
  };
};
