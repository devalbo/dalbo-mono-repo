import { spawn } from "node:child_process";
import { createServer } from "node:net";
import type { Inferred } from "dalbo-brands";
import type { FilePath, relayPortSchema } from "dalbo-facts";
import { endsWithSuite } from "dalbo-vitest-preset";
import { BIN, storeOf } from "#tests/helpers/realDalbo.ts";

/** A real `dalbo relay`, served and stopped, for the row it keeps (slice-013a, Design 23). */

type Port = Inferred<typeof relayPortSchema>;
/** A port nothing listens on now. */
export const freePort = (): Promise<Port> =>
  new Promise((resolve) => {
    const server = createServer();
    server.listen(0, () => {
      const at = server.address();
      server.close(() => {
        resolve(typeof at === "object" && at !== null ? at.port : 0);
      });
    });
  });

/** `dalbo relay` on `port`, stopped by SIGTERM once it says it's serving. */
export const relayStopped = async (workspace: FilePath, port: Port): Promise<void> => {
  const child = endsWithSuite(
    spawn(process.execPath, [BIN, "relay", "--port", String(port)], {
      cwd: workspace,
      env: {
        ...process.env,
        NO_COLOR: "1",
        TEST_DALBO_STORE_DIR: storeOf(workspace),
        DALBO_AUTHOR: "devalbo",
      },
    }),
  );
  await new Promise<void>((resolve) => {
    child.stdout.on("data", (chunk: Buffer) => {
      if (chunk.toString().includes("until stopped")) resolve();
    });
  });
  const closed = new Promise((resolve) => {
    child.on("close", resolve);
  });
  child.kill("SIGTERM");
  await closed;
};
