import { spawn } from "node:child_process";
import { once } from "node:events";
import { join } from "node:path";
import type { FilePath } from "dalbo-facts";
import { envIn } from "#tests/helpers/realDalbo.ts";
import type { FullStore } from "#tests/stress/judging/setting.ts";

/** Fills a workspace's store with `rows` of a repo's usual ones, `told` of each part kept (slice-033c). */
export const filled = async (
  workspace: FilePath,
  rows: FullStore["rows"],
  told: () => Promise<void>,
): Promise<void> => {
  const filling = spawn(
    process.execPath,
    [join(import.meta.dirname, "fillNow.ts"), workspace, String(rows)],
    { env: envIn(workspace, {}), stdio: ["ignore", "pipe", "inherit"] },
  );
  const ended = once(filling, "close");
  for await (const part of filling.stdout) if (String(part) !== "") await told();
  await ended;
  if (filling.exitCode !== 0) throw new Error("the store wasn't filled: what it said is above");
};
