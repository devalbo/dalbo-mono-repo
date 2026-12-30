import {
  chmodSync,
  existsSync,
  mkdirSync,
  readFileSync,
  realpathSync,
  writeFileSync,
} from "node:fs";
import { join, sep } from "node:path";
import { shownWords } from "dalbo-brands";
import { setTimeout as sleep } from "node:timers/promises";
import { filePathSchema, fileTextSchema } from "dalbo-facts";
import { toolArgSchema, toolInputSchema } from "#src/adapters/ports.ts";
import { branchRead } from "./branchReads.ts";
import { type Answer, READS, said } from "./reads.ts";
import {
  type Folder,
  type Ran,
  readState,
  type State,
  type Stop,
  writeState,
} from "./repoState.ts";
import { WRITES } from "./writes.ts";

/**
 * `git` and `pnpm` as a start's scenarios have them on the `PATH` (slice-044), never the real ones: git's questions and
 * changes over what `repoState.ts` keeps, and an install that says where it ran. Anything else asked fails, 97, naming it.
 *
 * `node startPrograms.ts <what's kept> <git | pnpm> <its words>`
 */

const [, , keptIn, program, ...raw] = process.argv;
const kept = filePathSchema.parse(keptIn);
const given = raw.map((word) => toolArgSchema.parse(word));
/** How git is to read: with no lock taken, and nothing put in another's place. */
const CHANGES_NOTHING = new Set<(typeof given)[number]>(
  ["--no-optional-locks", "--no-replace-objects"].map((word) => toolArgSchema.parse(word)),
);
/** Git's words that go before its command: another folder to be in, and what changes nothing here. */
const inOther = given[0] === "-C" ? given[1] : undefined;
const [verb, ...words] = given
  .slice(inOther === undefined ? 0 : 2)
  .filter((word) => !CHANGES_NOTHING.has(word));
const here = filePathSchema.parse(realpathSync(inOther ?? process.cwd()));
const HOW_LONG_MS = 30_000;

/** The folder git knows that this is in: the innermost, so a folder in the main checkout is its own. */
const folderOf = ({ folders }: State): Folder | undefined =>
  folders
    .filter(({ at }) => here === at || here.startsWith(`${at}${sep}`))
    .toSorted((one, other) => other.at.length - one.at.length)[0];

/** Which step this is, in a test's words; null for one no test stops. */
const stepOf = (): Stop | null => {
  if (program === "pnpm") return "install";
  if (verb === "worktree") return words[0] === "add" ? "folder" : "unmark";
  if (verb === "switch") return "branch";
  if (verb === "add") return "add";
  return verb === "commit" ? "commit" : null;
};

/** Waits while the test does something in the middle of an install, where it has asked to. */
const heldByTheTest = async (): Promise<void> => {
  if (!existsSync(join(kept, "hold"))) return;
  writeFileSync(join(kept, "installing"), "");
  const until = Date.now() + HOW_LONG_MS;
  while (!existsSync(join(kept, "go-on"))) {
    if (Date.now() > until) throw new Error("the test never let the install go on");
    await sleep(10);
  }
};

const installed = (state: State): Answer => {
  mkdirSync(join(here, "node_modules"), { recursive: true });
  return { code: 0, state };
};

const answered = (state: State): Answer => {
  if (program === "pnpm") return installed(state);
  const folder = folderOf(state);
  if (folder === undefined) return said(128, shownWords("fatal: not a git repository"));
  const name = verb ?? "";
  const does = READS.get(name) ?? branchRead(shownWords(name)) ?? WRITES.get(name);
  const input = verb === "hash-object" ? toolInputSchema.parse(readFileSync(0, "utf8")) : null;
  return does === undefined
    ? said(97, shownWords(`the stand-in git isn't asked this: git ${given.join(" ")}`))
    : does({ state, folder: { ...folder }, words, input });
};

/** What's made read-only as a step ends, so the write after it fails: each path the test wrote down for the step. */
const readOnlyAfter = (step: Stop): void => {
  const list = join(kept, `read-only-after-${step}`);
  if (!existsSync(list)) return;
  for (const path of readFileSync(list, "utf8").split("\n"))
    if (existsSync(path)) chmodSync(path, 0o555);
};

const before = readState(kept);
const step = stepOf();
const changes = step !== null && !(verb === "worktree" && words[0] === "list");
if (changes && before.stop === step) {
  writeState(kept, { ...before, stop: null });
  process.stderr.write(`stopped by the test at ${step}\n`);
  process.exitCode = 1;
} else {
  if (program === "pnpm") await heldByTheTest();
  const answer = answered(before);
  if (changes && answer.code === 0) {
    const ci = process.env["CI"];
    const ran: Ran = {
      program: program === "pnpm" ? "pnpm" : "git",
      at: here,
      words: given,
      ci: ci === undefined ? null : fileTextSchema.parse(ci),
    };
    // Read again: another's command may have changed it while an install was held.
    const now = answer.state === before ? readState(kept) : (answer.state ?? before);
    writeState(kept, { ...now, ran: [...now.ran, ran] });
    readOnlyAfter(step);
  }
  process.stdout.write(answer.out ?? "");
  process.stderr.write(answer.err ?? "");
  process.exitCode = answer.code;
}
