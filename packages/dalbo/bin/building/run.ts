import { resolve } from "node:path";
import { filePathSchema } from "dalbo-facts";
import type { CameOf } from "#src/workspace/shipped/builtHere.contract.ts";
import { saidOf } from "#src/workspace/shipped/builds/said.ts";
import { wentBack } from "./back.ts";
import { builtHere } from "./here.ts";
import { intoNamed } from "./into.ts";

/** What `pnpm dalbo:build` was asked, done (slices 045b and 045d). */

/** Said, and its exit: 0 for one put in use alone. */
const tell = (came: CameOf): void => {
  const lines = saidOf(came).join("\n");
  if (came.is === "used") {
    process.stdout.write(`${lines}\n`);
    return;
  }
  process.stderr.write(`${lines}\n`);
  process.exitCode = 1;
};

/** By the first word typed after it, if there's one. */
export const doneAsAsked = async ([
  asked,
]: readonly (typeof process.argv)[number][]): Promise<void> => {
  if (asked === undefined) {
    const came = await builtHere();
    tell(came);
    return;
  }
  if (asked === "--back") tell(wentBack());
  else await intoNamed(filePathSchema.parse(resolve(asked)));
};
