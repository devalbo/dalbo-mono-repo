import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { tempFolder } from "dalbo-vitest-preset";
import type { FilePath, RelayAddress } from "dalbo-facts";
import { dalbo, freshWorkspace, type RealRun, storeOf } from "#tests/helpers/realDalbo.ts";

/** A real dalbo killed at a moment of its write that's named, by what it's about to do (slice-062g). */

const MODULE = pathToFileURL(join(import.meta.dirname, "killedAtAStep.ts")).href;

type Words = Parameters<typeof dalbo>[1];
type Word = Words[number];
type Shown = ReturnType<typeof String.raw>;

export type StoreSet = "parity" | "trio";
const STORES: Readonly<Record<StoreSet, Words>> = {
  parity: ["sqlite", "evolu"],
  trio: ["sqlite", "evolu", "jsonl-fs"],
};

/** Where it's killed. SQLite's transaction is open round the others, so it's the last to have a write. */
export type KillPoint =
  | "before-its-lock"
  | "noted"
  | "in-the-first"
  | "in-all-but-one"
  | "in-all"
  | "in-its-pages"
  | "finishing-another";
/** What it's about to do there, as the module says it. */
const BEFORE: Readonly<Record<KillPoint, Word>> = {
  "before-its-lock": "^exec BEGIN EXCLUSIVE",
  noted: "^exec SAVEPOINT dalbo_write",
  "in-the-first": String.raw`^rm journal\.jsonl$`,
  "in-all-but-one": "^exec RELEASE dalbo_write",
  "in-all": String.raw`^rm \d{8}t\d{9}-[0-9a-f]{8}\.json$`,
  // SQLite's rows are written after a write's noted, so where another's is there to finish, its rows are the first.
  "finishing-another": '^run INSERT INTO "slice_added"',
  "in-its-pages": String.raw`^writeFile slice\.md\.writing`,
};

type Relay = readonly ["--relay", RelayAddress];

export interface KilledStore {
  readonly relay: Relay;
  readonly set: StoreSet;
  readonly workspace: FilePath;
  readonly folder: FilePath;
  readonly run: (by: Word, ...words: Words) => Promise<RealRun>;
}

export const adding = (name: Word): Words => ["slice", "add", "--name", name];

/** By the tests' own relay, where it's a command that syncs. */
const synced = (words: Words, relay: Relay): Words =>
  words[0]?.startsWith("slice") === true ? [...words, ...relay] : words;

const TROUBLE_KEPT = { TEST_DALBO_TROUBLE_MS: "60000" };

/** A store of its own with one slice in it, `first`. */
export const storeWith = async (set: StoreSet, relay: Relay): Promise<KilledStore> => {
  const workspace = await freshWorkspace();
  const run: KilledStore["run"] = (by, ...words) =>
    dalbo(workspace, synced(words, relay), { DALBO_AUTHOR: by, ...TROUBLE_KEPT });
  const root = set === "trio" ? ["--root", "records"] : [];
  const init = await run("cl-b", "init", "--store", set, ...root);
  if (init.code !== 0) throw new Error(`init failed: ${init.stdout}${init.stderr}`);
  await run("cl-b", ...adding("first"));
  return { set, relay, workspace, folder: storeOf(workspace), run };
};

/** `words` run by cl-b and killed there; one that ended by itself never reached it, and throws. */
export const killed = async (
  { workspace, relay }: KilledStore,
  at: KillPoint,
  words: Words,
): Promise<void> => {
  const { code, stderr } = await dalbo(workspace, synced(words, relay), {
    DALBO_AUTHOR: "cl-b",
    ...TROUBLE_KEPT,
    NODE_OPTIONS: `--import=${MODULE}`,
    TEST_STEPS: join(tempFolder("dalbo-steps-"), "steps"),
    TEST_KILLED_BEFORE: BEFORE[at],
  });
  if (code !== null) throw new Error(`it wasn't killed ${at}, and ended ${code}: ${stderr}`);
};

const NAMES: Words = ["first", "second", "third", "fourth"];

/** The names of the slices each store has by itself, in the order they were added. */
export const ofSlices = ({ set, relay, workspace }: KilledStore): Promise<readonly Shown[]> =>
  Promise.all(
    STORES[set].map((store) =>
      dalbo(workspace, synced(["slices"], relay), {
        DALBO_AUTHOR: "cl-b",
        DALBO_STORE: store,
      }).then(({ stdout }) => NAMES.filter((name) => stdout.includes(name)).join(" ")),
    ),
  );

/** What each store has after one killed there, `second`, and another after it. */
export const noted = (set: StoreSet, at: KillPoint): readonly Shown[] =>
  STORES[set].map(() => (at === "noted" ? "first third" : "first second third"));
