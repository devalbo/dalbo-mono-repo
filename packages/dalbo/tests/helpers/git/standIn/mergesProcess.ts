import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { branchNameSchema, filePathSchema } from "dalbo-facts";
import type { z } from "zod";
import type { toolArgSchema } from "#src/adapters/ports.ts";
import { commitAt, readMerges } from "./merges.ts";

/**
 * A stand-in for git, for `view conflicts`' scenarios (slice-048), run as `git` by dalbo, never real git. It answers a branch's
 * commit by its full name, a plan's hash, and `merge-tree` in the design's own words (Design 6), as git does: 0 and a tree where the
 * two merge; 1, a tree and each file, where they don't; 1 and nothing printed for what isn't a commit it has (Design 5). Anything else fails, named.
 *
 * `node mergesProcess.ts <its folder> <git's arguments>`
 */

type Word = z.input<typeof toolArgSchema>;

const TRIED = "merge-tree --write-tree -z --name-only --no-messages";
const HEAD = /^refs\/heads\/(.+?)(?:\^\{commit\})?$/u;
const TREE = "4b825dc642cb6eb9a060e54bf8d69288fbee4904";

const [, , folder, ...args] = process.argv;
const merges = readMerges(filePathSchema.parse(folder));

const said = (code: typeof process.exitCode, words: Word): void => {
  process.stdout.write(words);
  process.exitCode = code;
};

/** The commit a branch's full name is at, or git's silent 1 for none. */
const revParse = (name: Word): void => {
  const at = commitAt(merges, branchNameSchema.parse(name));
  said(at === null ? 1 : 0, at === null ? "" : `${at}\n`);
};

const mergeTree = (onto: Word, head: Word): void => {
  const known = [onto, head].every((commit) => merges.branches.some(({ at }) => at === commit));
  if (!known) {
    process.stderr.write(`merge-tree: ${onto} or ${head} - not something we can merge\n`);
    process.exitCode = 1;
    return;
  }
  const files =
    merges.conflicts.find((each) => each.onto === onto && each.head === head)?.files ?? [];
  said(files.length === 0 ? 0 : 1, [TREE, ...files].map((each) => `${each}\0`).join(""));
};

const [onto = "", head = ""] = args.slice(-2);
const name = args[0] === "rev-parse" && args.includes("--verify") ? HEAD.exec(head)?.[1] : null;
if (typeof name === "string") revParse(name);
else if (args.slice(0, -2).join(" ") === TRIED) mergeTree(onto, head);
else if (args.join(" ") === "hash-object --stdin") {
  const text = readFileSync(0);
  const hash = createHash("sha1")
    .update(`blob ${String(text.length)}\0`)
    .update(text);
  said(0, `${hash.digest("hex")}\n`);
} else {
  process.stderr.write(`the stand-in git isn't asked this by the design: git ${args.join(" ")}\n`);
  process.exitCode = 97;
}
