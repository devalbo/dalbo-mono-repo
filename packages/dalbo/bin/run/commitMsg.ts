// The repo's `commit-msg` hook runs it before commitlint (slice-029, Design 2; devalbo: "Refuse any
// merge body"): while a merge, cherry-pick or revert is in progress, the message is its subject alone,
// git's `# Conflicts:` lines refused with any other body (src/commits/mergeMessage.ts). Outside one it
// takes the message, leaving it to commitlint.
//
// Exits 0 when it takes the message, 1 when it refuses it, 2 when git can't say whether one is in
// progress or it was given no message. Run from the repo's root, as git runs its hooks.
import { readFileSync } from "node:fs";
import { filePathSchema, fileTextSchema } from "dalbo-facts";
import { gitAsked } from "#src/adapters/git/git.ts";
import { nodeProcesses } from "#src/adapters/node/processes.ts";
import { tellsItsTimes } from "#src/adapters/timings/ownTimes.ts";
import { timingOn } from "#src/adapters/timings/timings.ts";
import { mergeBodyRefusal } from "#src/commits/mergeMessage.ts";

tellsItsTimes(process.env);
const file = process.argv[2];
if (file === undefined) {
  process.stderr.write("usage: node packages/dalbo/bin/commitMsg.ts <message file>\n");
  process.exit(2);
}
const processes = timingOn(() => performance.now()).processes(nodeProcesses);
/** Null where it can't be said. A cherry-pick's and a revert's conflicts are kept as a merge's are (cl-rp1's review, finding 1). */
const unsettled = await gitAsked(processes)
  .workingFolder.unsettled(filePathSchema.parse(process.cwd()))
  .catch(() => null);
if (unsettled === null) {
  process.stderr.write(
    "dalbo: GIT_FAILED: git couldn't say whether a merge, cherry-pick or revert is in progress\n",
  );
  process.exit(2);
}
if (unsettled) {
  const refusal = mergeBodyRefusal(fileTextSchema.parse(readFileSync(file, "utf8")));
  if (refusal !== null) {
    process.stderr.write(`dalbo: MERGE_BODY: ${refusal}\n`);
    process.exit(1);
  }
}
