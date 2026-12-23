import {
  commandLine,
  envVar,
  lineBreak,
  type Message,
  message,
  value,
} from "@optique/core/message";
import type { StoreUnreadable } from "../../facts/json/jsonRead.ts";
import { RelaySlow } from "../../facts/evolu/waitFor.ts";
import { FlagsInvalid } from "../../workspace/workspaceConfig.ts";
import type { BackupPath } from "../../facts/layout/backup.ts";
import { jsonRootOf, type StoreConfig, type StoreId } from "../../facts/layout/config.ts";
import type { OlderWhy, StoreVersion, Unknown } from "../../facts/layout/version.ts";
import { REBUILDS } from "../../facts/migrating/steps.ts";
import type { RepoId, StoreFolder } from "../../facts/storeWhere.ts";
import { JSON_STORE_FILES, JSONL_FS, STORE_FILES } from "../../facts/storeWhere.ts";
import type { ShownWords } from "dalbo-brands";
import { bodyError, closeErrorOf } from "../../facts/parity/bodyError.ts";
import type { StoreUnwritable } from "../../facts/sqlite/unwritable.ts";
import type { LockWaitMs } from "../../facts/lockWait.ts";
import type { StoreLockedOf } from "../../facts/storeHolding.contract.ts";
import { type CommandError, type CommandResult, failed } from "../result.ts";
import type { JudgedWhere } from "./judged.ts";
import { suggested } from "../../catalog/said.ts";

/**
 * What a store folder's refusals say (slice-003a2c, Design 1), each with what to do: the judging's
 * verdicts in words, and the lock's. The judging itself is `judged.ts`.
 */

export const NEWER_ADVICE =
  "a newer dalbo's, or a draft's: run dalbo from main's head, or move the store aside";

export const wrongRepo = (
  folder: StoreFolder,
  name: string | undefined,
  holds: RepoId,
  repo: RepoId,
): CommandResult<never> =>
  failed(
    "STORE_WRONG_REPO",
    message`the store at ${value(folder)} is ${name ?? "another repo"}'s (${holds}), and this repo's id is ${repo}${lineBreak()}it was copied or renamed into this repo's place: move that folder aside`,
  );

export const configInvalid = (
  folder: StoreFolder,
  lines: readonly string[],
): CommandResult<never> =>
  failed(
    "STORE_CONFIG_INVALID",
    message`${value(`${folder}/${STORE_FILES.config}`)} isn't a store's config${lineBreak()}${lines.join("\n")}${lineBreak()}put it right: dalbo won't change it`,
  );

export const unknownWords = (unknown: Unknown): string => {
  if ("migration" in unknown) return `its migration ${unknown.migration}`;
  return "format" in unknown
    ? `its config says format ${String(unknown.format)}`
    : `its config says a store of type ${unknown.storeType}`;
};

/** A store's file or folder in the store folder, by its entry's id. */
export const fileOf = (config: StoreConfig, id: StoreId): string => {
  const entry = config.stores.find((each) => each.id === id);
  return entry?.type === "evolu" ? STORE_FILES.evolu : STORE_FILES.sqlite;
};

export const olderWords = (why: readonly OlderWhy[]): string =>
  why.map((each) => `${each.store} lacks ${each.missing.join(", ")}`).join("; ");

/** What's in a folder with no config, for `STORE_NOT_SET_UP`. */
export const notSetUp = (
  found: readonly string[],
  { folder, asMe }: JudgedWhere,
): CommandResult<never> =>
  failed(
    "STORE_NOT_SET_UP",
    message`${value(folder)} has no ${STORE_FILES.config}, ${found.length === 0 ? "and no store" : `and it holds ${found.join(" and ")}, made by an older dalbo`}${lineBreak()}set it up: ${commandLine(suggested("init", [], asMe))}`,
  );

/** A wait in seconds, whatever its length, as slice-033's contract has it: `10 s`, `0.2 s`. */
const waited = (ms: LockWaitMs): string => `${String(ms / 1000)} s`;

/**
 * Another dalbo held the store folder's lock, or SQLite's, past the wait: said for every command, in
 * one place, by `runRecorded` (slice-033).
 */
export const lockedError = ({ folder, waitMs }: StoreLockedOf): CommandError => ({
  code: "STORE_LOCKED",
  message: message`another dalbo has been using the store at ${value(folder)} for more than ${waited(waitMs)}${lineBreak()}run this again once it's done`,
});

/**
 * A SQLite file, or what SQLite keeps beside it, that can't be written, found before SQLite opened it:
 * for a read too, since SQLite writes there to read (slice-031a, item 54). Said as `lockedError` is.
 */
export const unwritableError = ({ path }: StoreUnwritable): CommandError => ({
  code: "STORE_WRITE_FAILED",
  message: message`${value(path)} can't be written, and SQLite needs to write there, even to read the store${lineBreak()}make it writable, then run this again`,
});

/**
 * An Evolu store's relay reached but silent past the wait as it opened to be read: refused, as its
 * facts may lack other authors' (slice-022a, A17; devalbo: "Refuse, with a code").
 */
export const relaySlowRefusal = (error: RelaySlow): CommandResult<never> =>
  failed(
    "RELAY_SLOW",
    message`the relay at ${value(error.relay)} didn't answer within ${value(`${String(error.waitMs)} ms`)}, so other authors' facts may be missing${lineBreak()}nothing was written: run this again`,
  );

/**
 * The feature flags not readable where slik pages render (slice-012f, answer 1): nothing written, the facts' write
 * undone in every store, the file to put right.
 */
export const flagsRefusal = ({ file, why }: FlagsInvalid): CommandResult<never> =>
  failed(
    "FLAGS_INVALID",
    message`${value(file)} can't be read as the feature flags: ${why}${lineBreak()}nothing was written: put it right, or remove it for every flag's default, and run it again`,
  );

/** `refusal`, with what a store's close threw after it, if one did: `closed`, in words. */
export const closedAfter = (
  refusal: { readonly success: false; readonly error: CommandError },
  closed: ShownWords | null,
): CommandResult<never> =>
  closed === null ? refusal : { success: false, error: { ...refusal.error, closeError: closed } };

/**
 * What a body threw, refused as `told` says of its error, whether or not its store's close failed after
 * it (slice-033, case 11); thrown on whole when `told` knows it for no refusal.
 */
export const refusedBy = (
  thrown: unknown,
  told: (error: unknown) => CommandResult<never> | null,
): CommandResult<never> => {
  const refusal = told(bodyError(thrown));
  if (refusal === null || refusal.success) throw thrown;
  return closedAfter(refusal, closeErrorOf(thrown));
};

/** A relay silent past the wait, or the feature flags not readable, refused; null for anything else. */
export const slowOrFlags = (error: unknown): CommandResult<never> | null => {
  if (error instanceof RelaySlow) return relaySlowRefusal(error);
  return error instanceof FlagsInvalid ? flagsRefusal(error) : null;
};

/**
 * `run`, a relay silent past the wait refused as `relaySlowRefusal` says, and the feature flags not readable as
 * `flagsRefusal` does, for a command under its lock.
 */
export const slowRefused = async <T>(
  run: () => Promise<CommandResult<T>>,
): Promise<CommandResult<T>> => {
  try {
    return await run();
  } catch (thrown) {
    return refusedBy(thrown, slowOrFlags);
  }
};

/** The config's stores, its pair left out. */
export const storesOf = (config: StoreConfig): readonly StoreId[] =>
  config.stores.filter((entry) => entry.type !== "parity").map((entry) => entry.id);

/** A time in a file's name: `20261213T082200Z`. */
export const stamp = (now: number): string =>
  new Date(now).toISOString().replaceAll(/[-:]/gu, "").replace(/\.\d+/u, "");

/** Where there's no store to fill from: the newest backup, or none (choice 8). */
export const backupWords = (newest: BackupPath | null): Message =>
  message`${newest === null ? message`there's no backup` : message`the newest backup: ${value(newest)}`}${lineBreak()}or start with an empty store: move ${STORE_FILES.config} aside`;

/** A path in a printed command: in double quotes, `"`, `$`, `` ` `` and `\` escaped (choice 8). */
export const quoted = (path: string): string =>
  `"${path.replaceAll(/["$`\\]/gu, String.raw`\$&`)}"`;

/**
 * A store lost (Design 1): filled from the others by `facts copy`; Evolu's under new secrets, what a
 * relay holds under the old ones lost (cl-vk7's Q4); with none left to fill from, the backup named.
 */
export const missingRefusal = (
  stores: readonly StoreId[],
  config: StoreConfig,
  { folder, asMe }: JudgedWhere,
  newest: BackupPath | null,
): CommandResult<never> => {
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
export const logUnreadable = (error: StoreUnreadable, asMe: string): CommandResult<never> =>
  failed(
    "STORE_UNREADABLE",
    message`${value(error.log)}, line ${String(error.line)}: ${error.why}${lineBreak()}put the line back from git, in ${value(error.root)}: ${commandLine(`git log -p -- ${error.log}`)}${lineBreak()}or move ${value(`${error.root}/${JSON_STORE_FILES.store}`)} aside and fill it from the others: ${commandLine(suggested("facts copy", [], asMe))}`,
  );

/** What an unreleased dalbo is told to do on the shared store (Design 4). */
const MAIN_ADVICE = message`run main's dalbo on it, or set ${envVar("DALBO_STORE_DIR")} for a store of your own`;

/**
 * An older shared store, found by an unreleased dalbo (Design 4): `STORE_OLDER`'s second words,
 * which never name `facts migrate`.
 */
export const olderUnreleased = (folder: StoreFolder, why: string): CommandResult<never> =>
  failed(
    "STORE_OLDER",
    message`the store at ${value(folder)} was made by an older dalbo than this one, which isn't released: ${why}${lineBreak()}${MAIN_ADVICE}`,
  );

/** `facts migrate` by an unreleased dalbo on the shared store (Design 4). */
export const unreleasedRefusal = (why: string): CommandResult<never> =>
  failed(
    "DALBO_UNRELEASED",
    message`this dalbo isn't released: ${why}${lineBreak()}run main's dalbo on the shared store, or set ${envVar("DALBO_STORE_DIR")} for a store of your own`,
  );

/**
 * An older store: brought up a store a run; or, missing the migration that rebuilds, the first run
 * alone, which reads every store (slice-003a2a, implementation 5).
 */
const olderRefusal = (
  version: Extract<StoreVersion, { readonly is: "older" }>,
  folder: StoreFolder,
  asMe: string,
): CommandResult<never> => {
  const rebuilds = version.why.some((each) => each.missing.includes(REBUILDS));
  const runs = version.why.map(
    (each) => `DALBO_STORE=${each.store} ${suggested("facts migrate", [], asMe)}`,
  );
  return failed(
    "STORE_OLDER",
    message`the store at ${value(folder)} was made by an older dalbo: ${olderWords(version.why)}${lineBreak()}${rebuilds ? message`make the review its rebuild is made from, then run the command at its end: ${commandLine(suggested("facts migrate", [], asMe))}` : message`bring it up to date, one store a run, the pair refused until both are: ${commandLine(runs.join(", then "))}`}`,
  );
};

/** Each verdict but current, said as the design says it, with what to do. */
export const refusalFor = (
  version: Exclude<StoreVersion, { readonly is: "current" }>,
  config: StoreConfig,
  where: JudgedWhere,
  newest: BackupPath | null = null,
): CommandResult<never> => {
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
  if (version.is === "unreadable") {
    const file = `${folder}/${fileOf(config, version.store)}`;
    const aside = `mv ${quoted(file)} ${quoted(`${file}-aside-${stamp(where.now())}`)}, then ${suggested("facts copy", [], asMe)}`;
    return failed(
      "STORE_UNREADABLE",
      message`${value(file)} isn't a SQLite database: ${version.why}${lineBreak()}${storesOf(config).length === 1 ? backupWords(newest) : message`move it aside and fill it from the other store: ${commandLine(aside)}`}`,
    );
  }
  if (version.is === "not-set-up") return notSetUp(version.found, where);
  return version.is === "wrong-repo"
    ? wrongRepo(folder, undefined, version.holds, where.repo ?? version.holds)
    : configInvalid(folder, version.lines);
};
