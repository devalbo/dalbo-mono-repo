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
export const logFor = (kind: Kind): JsonPath => FILES.at(logOf(placedSchema.parse(factOf(kind))));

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

/** Storage another's store has written a row of each kind to. */
export const withEveryKind = async (): Promise<JsonStorage> => {
  const storage = jsonStorage();
  const others = await storage.open(OTHER, { lists: LISTS });
  await others.write(KIND_NAMES.map((kind) => factOf(kind)));
  return storage;
};

/** `line` put before the first of the log's. */
const before = ({ files }: JsonStorage, log: JsonPath, line: FileText | "half a row\n"): void => {
  files.set(log, `${line}${files.get(log) ?? ""}`);
};
/** A line that's no row, in the log of `kind`'s. */
export const halfARow = (storage: JsonStorage, { kind }: FolderCase): void => {
  before(storage, logFor(kind), "half a row\n");
};
/** A good row of another folder's kind, in the log of `kind`'s. */
export const strayRow = (storage: JsonStorage, { kind, stray }: FolderCase): void => {
  const fact = factOf(stray);
  before(storage, logFor(kind), lineOf({ ...fact, id: idOf(fact, ME), author: ME }));
};
