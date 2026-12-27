import { counted, defaultBranded, type Inferred, type ShownWords } from "dalbo-brands";
import { durationMsSchema, type FilePath, type Timestamp, timestampSchema } from "dalbo-facts";
import { z } from "zod";
import type { Build } from "#src/workspace/shipped/build.contract.ts";

/**
 * slice-045d: this repo runs the dalbo it built (devalbo, 2026-12-27: "we should update our landing to publish to that dist directory and
 * use that for this repo now"). By cl-albo1, 2026-12-27, the seventh version, over slice-045b's `build.contract.ts`, of which nothing
 * changes. In `packages/dalbo/src/workspace/shipped/`.
 */

/**
 * A build's folder in `dist/`: the first 12 of its commit, and when it was begun, to the millisecond, which is its `builtAt` too. **Known before
 * it's built, and never the same twice,** so it's made where it stays, and one made again at a commit is another.
 */
export const buildNameSchema = defaultBranded(
  "BuildName",
  z.string().regex(/^[0-9a-f]{12}-\d{8}T\d{9}Z$/u),
).schema();
export type BuildName = Inferred<typeof buildNameSchema>;
export type NameOf = (build: Pick<Build, "commit" | "builtAt">) => BuildName;

/** How many of those that were put in use are on the list: the one in use, and two to go back to. */
export const BUILDS_KEPT = 3;
/**
 * `dist/in-use.json`: which build is run, the last of `builds`, and those it took over from, the oldest first. No file, and the source is run: no build was made here yet. `left`
 * are those taken off the list whose folder is still there, each with when. **A file and not a link:** on macOS a link renamed over another is missing to a
 * reader now and then, and a file isn't (cl-rv1/722, 1,952 of 247,880 looks, and none of 163,540). Written beside itself and renamed over, so
 * a reader has the one before or this one.
 */
export const IN_USE_FILE = "in-use.json";
export const inUseSchema = z.strictObject({
  builds: z.array(buildNameSchema).min(1).max(BUILDS_KEPT),
  left: z.array(z.strictObject({ name: buildNameSchema, at: timestampSchema })),
});
export type InUse = Inferred<typeof inUseSchema>;

/**
 * A build put in use: it goes last. **One at its own commit is taken off for it,** wherever it was, and else the oldest over `BUILDS_KEPT`. Whatever
 * comes off is in `left`, with `at`.
 */
export type PutInUse = (before: InUse | null, name: BuildName, at: Timestamp) => InUse;
/** `--back`, to the newest before the last that `runs`: it's the last now, and every one after it is in `left`. Null where none before does. */
export type GoneBack = (now: InUse, runs: ReadonlySet<BuildName>, at: Timestamp) => InUse | null;
/**
 * A build's own outside libraries, in its folder, at the lockfile's versions: put there after its content is worked out, and no link in it leads out. **So
 * nothing done to the repo's own changes a build** (devalbo, 2026-12-27: "if an install fails, stay on the one from before").
 */
export const OWN_LIBRARIES = "node_modules";

/** A build's folder is removed this long after it was last in use, or was begun, whichever is later. A build takes seconds, and so does a command. */
export const REMOVED_AFTER_MS = durationMsSchema.parse(3_600_000);
/**
 * The one rule for what's removed, as a build is put in use and at no other time, `--back` neither: a folder in `dist/` whose name is a build's, that isn't in
 * `builds`, was begun an hour ago by its name, and isn't in `left` for less than that. So neither one a command may still run in nor one on its trial.
 * Nothing else in `dist/` is ever looked at. A name in `left` whose folder is gone is dropped.
 */
export type BuildsToRemove = (
  folders: readonly BuildName[],
  now: InUse,
  at: Timestamp,
) => readonly BuildName[];

/** Where the one build is that everybody runs, found by files alone, git asked nothing. */
export interface Here {
  /**
   * The main checkout, whichever folder this is: this one where its `.git` is a folder; for a worktree, whose `.git` is a file, by the folder of git's that it names and
   * that one's `commondir`, each path in them read from its own file's folder where it isn't whole. Null where they lead to no folder that's there.
   */
  readonly mainCheckout: FilePath | null;
  /** The one in use there, read once, its folder there; null for none, or a file that can't be read. **Read with `node:` alone,** by a pattern of its own that a test holds equal to `buildNameSchema`'s (cl-vk7/606#4). */
  readonly inUse: BuildName | null;
}
/**
 * Which dalbo `pnpm dalbo` and the poll hook run. **The main checkout's build, in a worktree too** (devalbo, 2026-12-27: "i'd rather worktrees also run from the same
 * install"), by its own folder's path. With none, the main checkout's source and never the worktree's, `pnpm dalbo` saying so in one line on stderr with the command that
 * makes one, and the hook nothing. With no main checkout, `pnpm dalbo` is refused, naming `git worktree repair`, and the hook ends 0 with nothing said.
 */
export type WhichDalbo = (
  here: Here,
) =>
  | { readonly run: "build"; readonly in: FilePath; readonly name: BuildName }
  | { readonly run: "source"; readonly in: FilePath }
  | { readonly run: "none"; readonly because: "no-main-checkout" };

/**
 * `pnpm dalbo:dev`: the source of the folder it's typed in, on this store and no other, in that folder. The JSON store alone, its root in here too, made the first time it's needed: with no Evolu, nothing is synced. Git ignores it, and no build's
 * name is its, so nothing removes it.
 */
export const DEV_STORE = "packages/dalbo/dist/dev";
/** What names a store in the shell, or its kind. **All are set aside, whatever they say,** before anything of dalbo is loaded: a try never reaches a store that's named by mistake. */
export const DEV_SETS_ASIDE: readonly ["DALBO_STORE", "DALBO_STORE_DIR", "TEST_DALBO_STORE_DIR"] = [
  "DALBO_STORE",
  "DALBO_STORE_DIR",
  "TEST_DALBO_STORE_DIR",
];
/** What names `DEV_STORE` to dalbo, once those are set aside: with the tests' variable the runs waiting to be written would be beside the folder, and outlive it. */
export const DEV_NAMED_BY = "DALBO_STORE_DIR";
/** One line on stderr before anything else, so stdout is as the source prints it. */
export type DevLine = (store: FilePath) => ShownWords;

/** The bins chosen so. `commitMsg` and `scrubCheck` aren't: each is run by path, on the source it checks. */
export const CHOSEN_BINS: readonly ["dalbo", "pollHook"] = ["dalbo", "pollHook"];

const exitSchema = counted("what a trial has to end with", z.number().int().nonnegative());
/** One thing tried of a build: a bin, what it's given, and what it has to end with. */
export interface Tried {
  readonly bin: (typeof CHOSEN_BINS)[number] | "commitMsg" | "scrubCheck";
  readonly args: readonly (
    | "--version"
    | "help"
    | "init"
    | "--store"
    | "trio"
    | "--root"
    | "json"
    | "slices"
  )[];
  readonly stdin: "{}" | null;
  readonly ends: Inferred<typeof exitSchema>;
}
/**
 * What's tried of a build, in order, in a throwaway folder with a `pnpm-workspace.yaml`, a `package.json` with a name, a store and an author of its own, whatever the shell
 * has set: **every bin that's built, and all three stores made and read.** `commitMsg` and `scrubCheck` with no words give their usage, 2, and ask no git; one that can't load ends 1.
 */
export const TRIED: readonly Tried[] = [
  { bin: "dalbo", args: ["--version"], stdin: null, ends: 0 },
  { bin: "dalbo", args: ["help"], stdin: null, ends: 0 },
  { bin: "dalbo", args: ["init", "--store", "trio", "--root", "json"], stdin: null, ends: 0 },
  { bin: "dalbo", args: ["slices"], stdin: null, ends: 0 },
  { bin: "pollHook", args: [], stdin: "{}", ends: 0 },
  { bin: "commitMsg", args: [], stdin: null, ends: 2 },
  { bin: "scrubCheck", args: [], stdin: null, ends: 2 },
];

/** Why a build isn't put in use. */
export type NotUsed =
  /** In the main checkout alone: its commit isn't on `main`, or something wasn't committed. */
  | { readonly because: "not-landed"; readonly from: Exclude<Build["from"], "landed"> }
  /** Outside libraries that dalbo's `dependencies` don't name: whoever installs dalbo wouldn't have them. */
  | { readonly because: "library-not-named"; readonly libraries: readonly ShownWords[] }
  /** Ones it names at another version than the package of ours that imports them: what's run wouldn't be what was tested. */
  | { readonly because: "library-differs"; readonly libraries: readonly ShownWords[] }
  /** `pnpm deploy` failed, as where a library is gone from pnpm's store: what it said. The build's folder is removed. */
  | { readonly because: "own-libraries-not-put-in"; readonly said: ShownWords }
  /** One of `TRIED` ended with something else, or `--version` didn't name this build's commit and content, as where `build.json` is gone. */
  | {
      readonly because: "didnt-run";
      readonly tried: Tried;
      readonly ended: Inferred<typeof exitSchema> | null;
      readonly said: ShownWords;
    };

/** What our own packages name, each with its version, by the package's name. */
export type Named = ReadonlyMap<ShownWords, ReadonlyMap<ShownWords, ShownWords>>;
/**
 * The outside libraries a build asks for that dalbo doesn't name, or names at another version. By the library's own name: the bundler may give
 * a path within one, `drizzle-orm/…`, and `node:` ones, which are passed over.
 */
export type LibrariesWrong = (
  asked: readonly ShownWords[],
  dalbos: ShownWords,
  named: Named,
) => Extract<NotUsed, { readonly because: "library-not-named" | "library-differs" }> | null;

/**
 * What came of `pnpm dalbo:build`, or of it with `--back`, which tries those before in the same way, the newest first. **Where a build isn't used, nothing
 * changes:** the one in use goes on, since it has its own libraries. Ends 0 for `used` alone.
 */
export type CameOf =
  | { readonly is: "used"; readonly build: Build; readonly folder: FilePath }
  | {
      readonly is: "not-used";
      readonly why: NotUsed | { readonly because: "none-before" | "none-before-runs" };
      /** What everyone runs now: the source only where there was never a build here. */
      readonly now: "the one in use" | "the source";
    };
export type SaidOf = (came: CameOf) => readonly ShownWords[];
