import {
  agentSchema,
  DEFAULT_LISTS,
  type FileText,
  type Kinds,
  measureNameSchema,
  type RepoLists,
} from "dalbo-facts";
import { factOf, idOf, KIND_NAMES } from "dalbo-facts/shared-test";
import { jsonFilesAt, type JsonPath, lineOf, logOf, placedSchema } from "dalbo-store-json";
import { JSON_ROOT, type JsonStorage } from "#shared-test/index.ts";
import type { LogFolder } from "#src/reading/logsNeeded.contract.ts";
import { jsonStorage } from "./madeUp.ts";

/** A JSON store with a row of every kind, so a log in each of its folders, and what's done to one of them (slice-070a). */

export const FILES = jsonFilesAt(JSON_ROOT);
export const ME = agentSchema.parse("cl-vk7");
export const OTHER = agentSchema.parse("cl-rv1");

type Kind = keyof Kinds;

/** The repo's own lists, with the measure the rows here are of. */
export const LISTS: RepoLists = {
  ...DEFAULT_LISTS,
  measures: [measureNameSchema.parse("check-time")],
};

/** The log `kind`'s row here is in. */
export const logFor = (kind: Kind): JsonPath => {
  const placed = placedSchema.parse(factOf(kind, {}));
  return FILES.at(logOf(placed));
};

/** A folder, a kind whose rows are in it, and one whose rows are in another. */
export interface FolderCase {
  readonly folder: LogFolder;
  readonly kind: Kind;
  readonly stray: Kind;
}
export const FOLDERS: readonly FolderCase[] = [
  { folder: "slices", kind: "sliceAdded", stray: "repoNamed" },
  { folder: "agents", kind: "agentAdded", stray: "sliceAdded" },
  { folder: "runs", kind: "runStarted", stray: "candidateProposed" },
  { folder: "candidates", kind: "candidateProposed", stray: "agentAdded" },
  { folder: "days", kind: "repoNamed", stray: "sliceAdded" },
];

/** The case of `folder`, one of the five. */
export const caseOf = (folder: LogFolder): FolderCase => {
  const found = FOLDERS.find((each) => each.folder === folder);
  if (found === undefined) throw new Error(`no case of ${folder}`);
  return found;
};

/** Storage another's store has written a row of each kind to. */
export const withEveryKind = async (): Promise<JsonStorage> => {
  const storage = jsonStorage();
  const others = await storage.open(OTHER, { lists: LISTS });
  await others.write(KIND_NAMES.map((kind) => factOf(kind, {})));
  return storage;
};

type Files = Pick<JsonStorage, "files">;
type Text = NonNullable<ReturnType<Files["files"]["get"]>>;
/** A log's text, empty where there's none. */
export const textIn = ({ files }: Files, log: JsonPath): Text => files.get(log) ?? "";

/** `line` put before the first of the log's. */
const before = (storage: Files, log: JsonPath, line: FileText | "half a row\n"): void => {
  storage.files.set(log, `${line}${textIn(storage, log)}`);
};
/** A line that's no row, in the log of `kind`'s. */
export const halfARow = (storage: Files, { kind }: FolderCase): void => {
  before(storage, logFor(kind), "half a row\n");
};
/** A good row of another folder's kind, in the log of `kind`'s. */
export const strayRow = (storage: Files, { kind, stray }: FolderCase): void => {
  const fact = factOf(stray, {});
  before(storage, logFor(kind), lineOf({ ...fact, id: idOf(fact, ME), author: ME }));
};
