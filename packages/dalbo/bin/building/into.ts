import { existsSync, readdirSync } from "node:fs";
import { shownWords } from "dalbo-brands";
import type { FilePath } from "dalbo-facts";
import { whySaid } from "#src/workspace/shipped/builds/said.ts";
import { versionLine } from "#src/workspace/shipped/version.ts";
import { begun } from "./asked.ts";
import { refuse } from "./places.ts";
import { madeWhole } from "./whole.ts";

/** Into a folder that's named: it has to be empty, since what's there may be anyone's. Nothing's put in use, and it's given no libraries (slice-045b). */
export const intoNamed = async (out: FilePath): Promise<void> => {
  if (existsSync(out) && readdirSync(out).length > 0)
    refuse(shownWords(`dalbo: ${out} isn't empty: name a folder that is, or none for dist/`));
  const from = await begun();
  const made = await madeWhole(out, from);
  if (made.is === "wrong") refuse(shownWords(`dalbo: not built: ${whySaid(made.why)}`));
  else process.stdout.write(`${versionLine({ kind: "built", build: made.build })}\n${out}\n`);
};
