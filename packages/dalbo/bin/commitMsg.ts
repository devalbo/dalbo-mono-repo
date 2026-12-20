#!/usr/bin/env node
// The repo's `commit-msg` hook runs it before commitlint (slice-029, Design 2; devalbo: "Refuse any
// merge body"): while a merge is in progress, the merge's message is its subject alone, git's
// `# Conflicts:` lines refused with any other body (src/commits/mergeMessage.ts). Outside a merge it
// takes the message, leaving it to commitlint.
//
// Exits 0 when it takes the message, 1 when it refuses it, 2 when git can't say whether a merge is in
// progress or it was given no message. Run from the repo's root, as git runs its hooks.
import { spawnSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { fileTextSchema } from "../src/adapters/ports.ts";
import { mergeBodyRefusal } from "../src/commits/mergeMessage.ts";

const file = process.argv[2];
if (file === undefined) {
  process.stderr.write("usage: node packages/dalbo/bin/commitMsg.ts <message file>\n");
  process.exit(2);
}
const asked = spawnSync("git", ["rev-parse", "--git-path", "MERGE_HEAD"], { encoding: "utf8" });
if (asked.status !== 0) {
  process.stderr.write("dalbo: GIT_FAILED: git couldn't say whether a merge is in progress\n");
  process.exit(2);
}
if (existsSync(asked.stdout.trim())) {
  const refusal = mergeBodyRefusal(fileTextSchema.parse(readFileSync(file, "utf8")));
  if (refusal !== null) {
    process.stderr.write(`dalbo: MERGE_BODY: ${refusal}\n`);
    process.exit(1);
  }
}
