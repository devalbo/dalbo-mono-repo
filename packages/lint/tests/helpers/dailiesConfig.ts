import { execFileSync } from "node:child_process";
import { join } from "node:path";

const ROOT = join(import.meta.dirname, "..", "..", "..", "..");

/** `oxlint.dailies.config.ts` as oxlint reads it, its plugins loaded. */
export const dailiesConfig = (): ReturnType<typeof JSON.parse> =>
  JSON.parse(
    execFileSync(
      join(ROOT, "node_modules/.bin/oxlint"),
      ["-c", "oxlint.dailies.config.ts", "--print-config"],
      { cwd: ROOT, encoding: "utf8" },
    ),
  );
