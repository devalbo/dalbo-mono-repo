import type { Message } from "@optique/core/message";
import { commandLine, envVar, lineBreak, message, value } from "@optique/core/message";
import { ConfigInvalid } from "#src/workspace/workspaceConfig.ts";
import type { BackupPath } from "#src/facts/layout/backup.ts";
import { jsonRootOf, type StoreConfig, type StoreId } from "#src/facts/layout/config.ts";
import type { OlderWhy, StoreVersion, Unknown } from "#src/facts/layout/version.ts";
import type { Clock, Repo, RepoId, StoreFolder } from "dalbo-facts";
import { JSON_STORE_FILES, JSONL_FS, STORE_FILES } from "dalbo-facts";
import { type ShownWords, shownWords } from "dalbo-brands";
import {
  type CommandResult,
  failed,
  type Faulted,
  faulted,
  type Refused,
} from "#src/commands/result.ts";
import type { NoStore } from "#src/commands/signed/setAside.ts";
import { evoluRefusal } from "#src/commands/signed/evoluRefusal.ts";
import {
  fileWhere,
  type LineUnreadableError,
  storeNamed,
  thrownApart,
} from "dalbo-store-interface";
import type { JudgedWhere } from "./judged.ts";
import type { unreleasedOn } from "#src/commands/store/migrating/released.ts";
import { lineProblem } from "#src/recording/trouble/problems.ts";
import { suggested } from "#src/catalog/said.ts";

/** The store whose list is looked at, so the only one a verdict can call no store (slice-062). */
export const SQLITE = storeNamed("sqlite");

/**
 * What a store folder's refusals say (slice-003a2c, Design 1), each with what to do: the judging's
 * verdicts in words, and the lock's. The judging itself is `judged.ts`.
 */

export const NEWER_ADVICE = "a newer dalbo's, or a draft's: run dalbo from main's head";

export const wrongRepo = (
  folder: StoreFolder,
  name: Repo | undefined,
  holds: RepoId,
  repo: RepoId,
): Refused =>
  failed(
    "STORE_WRONG_REPO",
    message`the store at ${value(folder)} is ${name ?? "another repo"}'s (${holds}), and this repo's id is ${repo}${lineBreak()}it was copied or renamed into this repo's place: move that folder aside`,
  );

export const configInvalid = (
  folder: StoreFolder,
  lines: Extract<StoreVersion, { readonly is: "config-invalid" }>["lines"],
): Refused =>
  failed(
    "STORE_CONFIG_INVALID",
    message`${value(`${folder}/${STORE_FILES.config}`)} isn't a store's config${lineBreak()}${lines.join("\n")}${lineBreak()}put it right: dalbo won't change it`,
  );

export const unknownWords = (unknown: Unknown): ShownWords => {
  if ("migration" in unknown) return shownWords(`its migration ${unknown.migration}`);
  return shownWords(
    "format" in unknown
      ? `its config says format ${String(unknown.format)}`
      : `its config says a store of type ${unknown.storeType}`,
  );
};

/** A store's file or folder in the store folder, by its entry's id. */
export const fileOf = (config: StoreConfig, id: StoreId) => {
  const entry = config.stores.find((each) => each.id === id);
  return entry?.type === "evolu" ? STORE_FILES.evolu : STORE_FILES.sqlite;
};

export const olderWords = (why: readonly OlderWhy[]): ShownWords =>
  shownWords(why.map((each) => `${each.store} lacks ${each.missing.join(", ")}`).join("; "));

/** What's in a folder with no config, for `STORE_NOT_SET_UP`. */
export const notSetUp = (
  found: Extract<StoreVersion, { readonly is: "not-set-up" }>["found"],
  { folder, asMe }: JudgedWhere,
): Refused =>
  failed(
    "STORE_NOT_SET_UP",
    message`${value(folder)} has no ${STORE_FILES.config}, ${found.length === 0 ? "and no store" : `and it holds ${found.join(" and ")}, made by an older dalbo`}${lineBreak()}set it up: ${commandLine(suggested("init", [], asMe))}`,
  );

/** `refusal`, with what a store's close threw after it, if one did: `closed`, in words. */
export const closedAfter = (refusal: Refused, closed: ShownWords | null): Refused =>
  closed === null ? refusal : { success: false, error: { ...refusal.error, closeError: closed } };

/**
 * What a body threw, refused as `told` says of its error, whether or not its store's close failed after
 * it (slice-033, case 11); thrown on whole when `told` knows it for no refusal.
 */
export const refusedBy = (
  thrown: unknown,
  told: (error: unknown) => CommandResult<never> | null,
): Refused => {
  const { body, closes } = thrownApart(thrown);
  const refusal = told(body);
  if (refusal === null || refusal.success) throw thrown;
  return closedAfter(refusal, closes);
};

/** A relay silent past the wait, an Evolu database that can't be read, or no config to read a setting from, refused; null for anything else. */
export const slowOrConfig = (error: unknown, now: Clock["now"]): CommandResult<never> | null => {
  const evolus = error instanceof Error ? evoluRefusal(error, now) : null;
  if (evolus !== null) return evolus;
  return error instanceof ConfigInvalid ? { success: false, error: error.refusal } : null;
};

/**
 * `run`, a relay silent past the wait refused as `relaySlowRefusal` says, and no config to read a setting
 * from as it says itself, for a command under its lock. `now` is read only for a file to set aside.
 */
export const slowRefused = async <T>(
  now: Clock["now"],
  run: () => Promise<CommandResult<T>>,
): Promise<CommandResult<T>> => {
  try {
    return await run();
  } catch (thrown) {
    return refusedBy(thrown, (error) => slowOrConfig(error, now));
  }
};

/** The config's stores, its pair left out. */
export const storesOf = (config: StoreConfig): readonly StoreId[] =>
  config.stores.filter((entry) => entry.type !== "parity").map((entry) => entry.id);

/** Where there's no store to fill from: the newest backup, or none (choice 8). */
export const backupWords = (newest: BackupPath | null): Message =>
  message`${newest === null ? message`there's no backup` : message`the newest backup: ${value(newest)}${lineBreak()}move any ${STORE_FILES.sqlite}-wal and -shm aside before one of its is put back: SQLite would write them over it`}${lineBreak()}or start with an empty store: move ${STORE_FILES.config} aside`;

/**
 * A store lost (Design 1): filled from the others by `facts copy`; Evolu's under new secrets, what a
 * relay holds under the old ones lost (cl-vk7's Q4); with none left to fill from, the backup named.
 */
export const missingRefusal = (
  stores: readonly StoreId[],
  config: StoreConfig,
  { folder, asMe }: JudgedWhere,
  newest: BackupPath | null,
): Refused => {
  const root = jsonRootOf(config);
  const json = config.stores.find((entry) => entry.type === JSONL_FS)?.id;
  const inFolder = stores.filter((id) => id !== json);
  const files = inFolder.map((id) => fileOf(config, id));
  // the JSON store's folder is under its root, not the store folder (slice-003a3, Design 1), and
  // its loss is said in the others' words (Design 6, amended 2026-12-15)
  const jsonLost =
    root === null || json === undefined || !stores.includes(json)
      ? null
      : message`${JSON_STORE_FILES.store} isn't in ${value(root)}, and ${STORE_FILES.config} says it was made`;
  const folderLost =
    files.length === 0
      ? null
      : message`${files.join(" and ")} ${files.length === 1 ? "isn't" : "aren't"} in ${value(folder)}, and ${STORE_FILES.config} says it was made`;
  const lost = [folderLost, jsonLost]
    .filter((part): part is Message => part !== null)
    .reduce((sofar, part) => message`${sofar}; ${part}`);
  const copy = commandLine(suggested("facts copy", [], asMe));
  if (storesOf(config).every((id) => stores.includes(id))) {
    return failed("STORE_MISSING", message`${lost}${lineBreak()}${backupWords(newest)}`);
  }
  return failed(
    "STORE_MISSING",
    files.includes(STORE_FILES.evolu)
      ? message`${lost}${lineBreak()}${newest === null ? message`its secrets went with it, and no backup has them` : message`its secrets went with it; the newest backup has them: ${value(newest)}`}${lineBreak()}or fill it from the others under new secrets, what a relay holds under the old ones lost: ${copy}`
      : message`${lost}${lineBreak()}fill it from the others: ${copy}`,
  );
};

/**
 * A JSON store's line before its last that isn't a fact (slice-003a3, Design 3, amended): never
 * dropped or repaired; put back from git, or the store moved aside and filled from the others.
 */
export const logUnreadable = (error: LineUnreadableError, asMe: ShownWords): Faulted =>
  faulted(
    "STORE_UNREADABLE",
    message`${value(error.log)}, line ${String(error.line)}: ${error.why}${lineBreak()}put the line back from git, in ${value(error.root)}: ${commandLine(`git log -p -- ${error.log}`)}${lineBreak()}or move ${value(`${error.root}/${JSON_STORE_FILES.store}`)} aside and fill it from the others: ${commandLine(suggested("facts copy", [], asMe))}`,
    { stores: [JSONL_FS], problem: lineProblem(error), where: fileWhere(error.log), writing: null },
  );

/** Why this dalbo isn't released, as the look at it says. */
type WhyUnreleased = NonNullable<Awaited<ReturnType<typeof unreleasedOn>>>;

/** What an unreleased dalbo is told to do on the shared store (Design 4). */
const MAIN_ADVICE = message`run main's dalbo on it, or set ${envVar("DALBO_STORE_DIR")} for a store of your own`;

/**
 * An older shared store, found by an unreleased dalbo (Design 4): `STORE_OLDER`'s second words,
 * which never name `facts migrate`.
 */
export const olderUnreleased = (folder: StoreFolder, why: WhyUnreleased): Refused =>
  failed(
    "STORE_OLDER",
    message`the store at ${value(folder)} was made by an older dalbo than this one, which isn't released: ${why}${lineBreak()}${MAIN_ADVICE}`,
  );

/** `facts migrate` by an unreleased dalbo on the shared store (Design 4). */
export const unreleasedRefusal = (why: WhyUnreleased): Refused =>
  failed(
    "DALBO_UNRELEASED",
    message`this dalbo isn't released: ${why}${lineBreak()}run main's dalbo on the shared store, or set ${envVar("DALBO_STORE_DIR")} for a store of your own`,
  );

/** The last commit of `main` whose dalbo brings version 1's rows up; its steps are in the guide. */
const LAST_FOR_TOO_OLD = shownWords("fb5da3f1d1239750d10ac333ed9410150c78fbe6");
/** Where the steps are, by hand (slice-062h, Design 7). */
export const TOO_OLD_STEPS = message`docs/guide/stores.md, "A store from before 2026-12-14"`;

/** A store of version 1's: refused with the way on, by an older dalbo, and then this one (slice-062h, Design 7). */
export const tooOld = (folder: StoreFolder): Refused =>
  failed(
    "STORE_TOO_OLD",
    message`the store at ${value(folder)} was last written by a dalbo from before 2026-12-14, and this one can't bring it up${lineBreak()}nothing was changed: dalbo at commit ${LAST_FOR_TOO_OLD} can, and then this one goes on from there${lineBreak()}how, step by step: ${TOO_OLD_STEPS}`,
  );

/** An older store: brought up a store a run. */
const olderRefusal = (
  version: Extract<StoreVersion, { readonly is: "older" }>,
  folder: StoreFolder,
  asMe: ShownWords,
): Refused => {
  const runs = version.why.map(
    (each) => `DALBO_STORE=${each.store} ${suggested("facts migrate", [], asMe)}`,
  );
  return failed(
    "STORE_OLDER",
    message`the store at ${value(folder)} was made by an older dalbo: ${olderWords(version.why)}${lineBreak()}bring it up to date, one store a run, the pair refused until both are: ${commandLine(runs.join(", then "))}`,
  );
};

/** Each verdict but current, said as the design says it, with what to do. */
export const refusalFor = (
  version: Exclude<StoreVersion, { readonly is: "current" } | NoStore>,
  config: StoreConfig,
  where: JudgedWhere,
  newest: BackupPath | null = null,
): Refused => {
  const { folder, asMe } = where;
  if (version.is === "older") return olderRefusal(version, folder, asMe);
  if (version.is === "diverged") {
    return failed(
      "STORE_DIVERGED",
      message`the store at ${value(folder)} is from a dalbo this one doesn't know: ${unknownWords(version.unknown)}${lineBreak()}${NEWER_ADVICE}`,
    );
  }
  if (version.is === "missing") return missingRefusal(version.stores, config, where, newest);
  if (version.is === "unlisted") {
    return failed(
      "STORE_UNLISTED",
      message`${version.stores.map((type) => (type === "evolu" ? STORE_FILES.evolu : STORE_FILES.sqlite)).join(" and ")} is in ${value(folder)}, and ${STORE_FILES.config} doesn't name it${lineBreak()}put its entry back, or move it out of the folder`,
    );
  }
  if (version.is === "not-set-up") return notSetUp(version.found, where);
  return version.is === "wrong-repo"
    ? wrongRepo(folder, undefined, version.holds, where.repo ?? version.holds)
    : configInvalid(folder, version.lines);
};
