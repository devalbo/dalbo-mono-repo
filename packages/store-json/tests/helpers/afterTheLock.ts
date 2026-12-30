import {
  type Agent,
  agentSchema,
  type DalboFacts,
  type FactOf,
  FACTS,
  type FileText,
  type SliceName,
} from "dalbo-facts";
import {
  JSON_ROOT,
  type JsonStorage,
  jsonStorageOf,
  type MemoryFileOps,
  memoryFileOps,
} from "#shared-test/index.ts";
import { type FileOps, type JsonPath, jsonPathSchema } from "#src/fileOps.ts";
import { MADE_UP, madeUp, pagesMade } from "#tests/helpers/madeUp.ts";
import { type PagePath, pagePathSchema, type PagesOfRows } from "dalbo-store-interface";
import { jsonFilesAt } from "#src/jsonFiles.ts";
import type { JsonStore } from "#src/jsonStore.ts";
import { readingAll } from "#src/reading/logsRead.ts";
import { sliceAddedFact } from "dalbo-facts/shared-test";
import { vi } from "vitest";

/** Pages written once the store's lock has been let go (slice-033c, Design 13a), looked at by what's on the disk alone. */

const AGENT_A: Agent = agentSchema.parse("agent-a");
const AGENT_B: Agent = agentSchema.parse("agent-b");
const STORE = `${JSON_ROOT}/store/`;
const LEFT = `${STORE}pages-to-write/`;
/** The store's files, by their places. */
const FILES: Readonly<ReturnType<typeof jsonFilesAt>> = jsonFilesAt(JSON_ROOT);

type Fact = FactOf<DalboFacts>;
/** What a write is given. */
type Facts = Readonly<Parameters<JsonStore<DalboFacts>["write"]>[0]>;

/** The slice each of the two writes is of: one page between them. */
const FIRST: Fact = sliceAddedFact({ sliceId: "slice-001", sliceName: "the first" });
const SECOND: Fact = sliceAddedFact({ sliceId: "slice-001", sliceName: "the second" });
/** One more, on a page of its own. */
const LATER: Fact = sliceAddedFact({ sliceId: "slice-009", sliceName: "one more" });

type Files = JsonStorage["files"];
/** The disk, to be looked at. */
interface Disk {
  readonly files: Pick<Files, "get" | "keys" | "entries">;
}

/** Every row in the logs, a stopped write's journal not replayed. */
const rowsIn = async ({ files }: Disk) => {
  const copy = memoryFileOps(new Map(files.entries()), new Set());
  const { rows } = await readingAll(copy.ops, FILES, FACTS, null)();
  return rows.map(({ type, stored }) => ({ type, ...stored }));
};

/** The slices' names there are. */
const namesIn = async ({ store }: Pick<Dalbo, "store">): Promise<readonly SliceName[]> => {
  const slices = await store.list("sliceAdded");
  return slices.map(({ sliceName }) => sliceName);
};

const at = (page: PagePath): JsonPath => jsonPathSchema.parse(`${JSON_ROOT}/${page}`);

/** Each page on the disk that isn't as the rows make it, or isn't there, or that no row makes. */
const wrongPages = async (disk: Disk): Promise<readonly PagePath[]> => {
  const rows = await rowsIn(disk);
  const made = new Map(pagesMade(rows).map(({ page, text }) => [at(page), text]));
  const there = [...disk.files.keys()].filter((path) => !path.startsWith(STORE));
  return [...new Set([...made.keys(), ...there])]
    .filter((path) => disk.files.get(path) !== made.get(path))
    .map((path) => pagePathSchema.parse(path.slice(JSON_ROOT.length + 1)));
};

/** What writes have left to be paged, by path. */
const leftIn = ({ files }: Disk): readonly JsonPath[] =>
  [...files.keys()].filter((path) => path.startsWith(LEFT));

/** What's still to be put right. */
interface Undone {
  readonly wrong: readonly PagePath[];
  readonly left: readonly JsonPath[];
}
const undoneIn = async (disk: Disk): Promise<Undone> => {
  const wrong = await wrongPages(disk);
  return { wrong, left: leftIn(disk) };
};
/** As it is where a write has ended and nothing failed. */
const NOTHING_UNDONE: Undone = { wrong: [], left: [] };

/** Whether each page that isn't right is at least known not to be: a file says there's more to do, or names that page as one that couldn't be written. */
const isKnown = async (disk: Disk): Promise<boolean> => {
  const { wrong, left } = await undoneIn(disk);
  const stale = disk.files.get(jsonPathSchema.parse(`${STORE}pages-stale.jsonl`)) ?? "";
  return left.length > 0 || wrong.every((page) => stale.includes(`"${page}"`));
};

const leave = (files: Pick<Files, "set">, name: JsonPath, text: FileText): void => {
  files.set(jsonPathSchema.parse(`${LEFT}${name}`), text);
};

/** A dalbo open on the store, and the file operations that are its own. */
interface Dalbo {
  readonly store: JsonStore<DalboFacts>;
  readonly files: MemoryFileOps;
}

const dalboOn = async (
  storage: Pick<JsonStorage, "open" | "last">,
  author: Agent,
): Promise<Dalbo> => {
  const store = await storage.open(author);
  return { store, files: storage.last() };
};

/** A place in a write, counted in its file operations. */
type Place = Parameters<MemoryFileOps["stopAfter"]>[0];
/** Every place of a write, and those once its facts are kept. */
interface Places {
  readonly all: readonly Place[];
  readonly kept: readonly Place[];
}

type Given =
  | Parameters<FileOps["read"]>
  | Parameters<FileOps["append"]>
  | Parameters<FileOps["cutTo"]>;

/** `run` begun once, as the `place`th file operation from now is done, and not waited for. */
const meetAt = ({ ops, done }: MemoryFileOps, place: Place, run: () => void): void => {
  const from = done.length;
  const real = { ...ops };
  const meeting =
    <G extends Given, R>(does: (...given: G) => R) =>
    (...given: G): R => {
      const result = does(...given);
      if (done.length - from === place) run();
      return result;
    };
  vi.spyOn(ops, "read").mockImplementation(meeting(real.read));
  vi.spyOn(ops, "append").mockImplementation(meeting(real.append));
  vi.spyOn(ops, "writeWhole").mockImplementation(meeting(real.writeWhole));
  vi.spyOn(ops, "cutTo").mockImplementation(meeting(real.cutTo));
  vi.spyOn(ops, "remove").mockImplementation(meeting(real.remove));
  vi.spyOn(ops, "list").mockImplementation(meeting(real.list));
  vi.spyOn(ops, "sync").mockImplementation(meeting(real.sync));
};

/** Two dalbos open on a store. */
interface Two {
  readonly storage: JsonStorage;
  readonly one: Dalbo;
  readonly other: Dalbo;
}

const twoMaking = async (held: Facts, of: PagesOfRows["of"]): Promise<Two> => {
  const storage = jsonStorageOf({ ...madeUp(), pages: { ...MADE_UP, of } });
  const maker = await storage.open(AGENT_B);
  await maker.write(held);
  const one = await dalboOn(storage, AGENT_A);
  const other = await dalboOn(storage, AGENT_B);
  return { storage, one, other };
};
/** Two dalbos open on a store whose rows are `held`. */
const two = (held: Facts): Promise<Two> => twoMaking(held, MADE_UP.of);
/** The same, `broken` a page that can't be made while `isBroken` says so. */
const twoUnmaking = (held: Facts, broken: PagePath, isBroken: () => boolean): Promise<Two> =>
  twoMaking(held, (rows) => {
    const read = MADE_UP.of(rows);
    return {
      made: read.made,
      textOf: (page) => {
        if (page === broken && isBroken()) throw new Error("not to be made, by the test");
        return read.textOf(page);
      },
    };
  });

/** The places of a write of `facts` on a store whose rows are `held`. */
const placesOf = async (held: Facts, facts: Facts): Promise<Places> => {
  const { one } = await two(held);
  const from = one.files.done.length;
  await one.store.write(facts);
  const done = one.files.done.slice(from);
  const last = done.findLastIndex(
    (operation) => operation.startsWith("sync ") && operation.endsWith("/store/journal.jsonl"),
  );
  const all = done.map((_, before) => before + 1);
  return { all, kept: all.slice(last + 1) };
};

export {
  AGENT_A,
  AGENT_B,
  FILES,
  type Facts,
  FIRST,
  SECOND,
  LATER,
  type Disk,
  namesIn,
  at,
  wrongPages,
  leftIn,
  type Undone,
  undoneIn,
  NOTHING_UNDONE,
  isKnown,
  leave,
  type Dalbo,
  dalboOn,
  type Place,
  type Places,
  meetAt,
  type Two,
  two,
  twoUnmaking,
  placesOf,
};
