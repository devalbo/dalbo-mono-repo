import { createHash } from "node:crypto";
import { type ShownWords, shownWords } from "dalbo-brands";
import {
  type BranchStart,
  type Code,
  type Context,
  type FilePath,
  type Landed,
  envValueSchema,
  filePathSchema,
  type FileText,
  type ProcessOutput,
  type Say,
  type SliceStartAsked,
  type StoreChoice,
} from "../../src/adapters/ports.ts";
import { type Blob, blobSchema, type Commit, commitSchema } from "../../src/facts/sliceSchema.ts";
import { type DalboFacts, FACTS, type FactId, type FactOf } from "../../src/facts/schema.ts";
import { factId } from "../../src/facts/store.ts";
import { relayAddressSchema } from "../../src/facts/relay.ts";
import {
  type FakeLayout,
  type FakeLayoutOptions,
  fakeLayout,
  type LayoutPorts,
} from "./fakeLayout.ts";
import { type StoreFolder, storeFolderSchema } from "../../src/facts/storeWhere.ts";
import { filesOver } from "./fakeFiles.ts";
import { landedOver } from "./fakeLanded.ts";
import { heldOver, memoryStore, type Row } from "./memoryStore.ts";
import { parityOver } from "../../src/adapters/parity.ts";
import { type Agent, agentSchema } from "../../src/facts/sliceSchema.ts";
import { nodeVersionSchema } from "../../src/commands/nodeVersion.ts";
import { formatMessage } from "@optique/core/message";

/** Paths as a test writes them, branded. */
export const path = (raw: string): FilePath => filePathSchema.parse(raw);

/** The fake repo's first commit, and its moniker's fallback, the first 12 of it. */
export const ROOT_COMMIT: Commit = commitSchema.parse("0123456789abcdef0123456789abcdef01234567");

export interface FakeOptions extends FakeLayoutOptions {
  /** Files by path, as text. */
  readonly files?: Readonly<Record<string, string>>;
  readonly storeDir?: string;
  /** Links in the files, each one's path to where it points: followed by `realPath`. */
  readonly links?: Readonly<Record<string, string>>;
  readonly testStoreDir?: string;
  /** Successive clock readings; the last repeats. */
  readonly clock?: readonly number[];
  /** A kind of store whose writes fail, as a full disk would make them. */
  readonly failing?: "sqlite" | "evolu";
  /** How many writes it refuses before taking them again, as a disk freed; always unless given. */
  readonly failTimes?: number;
  /**
   * The fact of a write the failing store refuses, counted from 1, keeping none of that write, as a
   * store all or none does (slice-003a1, implementation, step 2); a write of fewer facts is taken.
   * The first unless given.
   */
  readonly failAtFact?: number;
  /**
   * SQLite's COMMIT failing, as a full disk makes it, what it wrote undone (`heldOver`): at the end
   * of `exclusive`, as every command's (slice-003a1, V10); `failTimes` times, when that's given.
   */
  readonly failingCommit?: true;
  /** Folders whose files can't be written, as a read-only folder refuses them. */
  readonly readOnly?: readonly string[];
  /** Where the code is kept, as the fake `Code` answers it. */
  readonly code?: FakeCode;
  /** The authors with an Evolu database in the store folder; none unless given. */
  readonly authors?: readonly string[];
  /** `DALBO_STORE`, as a test sets it; not set (so `parity`) unless given. */
  readonly store?: string;
  /** `DALBO_AUTHOR`, as the shell sets it; not set unless given. */
  readonly author?: string;
  /** The Node running, as `26.14.0` (the default). */
  readonly node?: string;
  /** Styled words marked `<style>…</style>`, to see what's styled how; plain unless said. */
  readonly marked?: boolean;
  /** How messages for stderr are said; as the rest, unless given. */
  readonly sayError?: Say;
}

/** The state the fake `Code` answers from. */
export interface FakeCode {
  /** Each branch there, by name, to its head. */
  readonly branches?: Readonly<Record<string, Commit>>;
  /** What each branch began with; a branch there with none given has nothing of its own yet. */
  readonly starts?: Readonly<Record<string, BranchStart>>;
  /** Whether the working tree has changes; none unless said. */
  readonly uncommitted?: boolean;
  /** The files each branch holds, by its name, as `holds` finds them; none unless said. */
  readonly holding?: Readonly<Record<string, readonly string[]>>;
  /** Whether dalbo is released, landed unless said; "fails" as git failing. Each ask recorded. */
  readonly landed?: Landed | "fails";
  readonly landedAsked?: FilePath[];
}

/** The hash git gives text as a blob (SHA-1): `blob <length>\0<text>`, hashed. */
export const gitBlobOf = (text: FileText): Blob =>
  blobSchema.parse(
    createHash("sha1")
      .update(`blob ${String(Buffer.byteLength(text))}\0${text}`)
      .digest("hex"),
  );

/** A store opened through the fake: where, and as which choice. */
export interface Opened {
  readonly folder: StoreFolder;
  /** What was chosen; SQLite opened for the pair (`openSqlite`) takes no relay. */
  readonly choice: StoreChoice | { readonly kind: "sqlite"; readonly author: Agent };
}

export interface Fake {
  readonly ctx: Context;
  readonly printed: ShownWords[];
  readonly layout: FakeLayout;
  /** What was printed on stderr. */
  readonly printedError: ShownWords[];
  /** Each store opened, in order. */
  readonly opened: Opened[];
  /** Each kind of store's rows, kept apart, as the real stores are. */
  /** SQLite's rows, and Evolu's: every author's database together, as no relay keeps them apart. */
  readonly rows: {
    readonly sqlite: Map<FactId, Row<DalboFacts>>;
    readonly evolu: Map<FactId, Row<DalboFacts>>;
  };
  /** Each slice's branch `Code` was asked to make, in order. */
  readonly startsAsked: SliceStartAsked[];
  /** The files, by path, as text: those given, and those written. */
  readonly files: Map<string, string>;
}

/** Whether SQLite's COMMIT fails, asked at each: `failTimes` times when that's given, then taken. */
const commitFailing = (options: FakeOptions): (() => boolean) => {
  let asked = 0;
  return () => {
    asked += 1;
    return (
      options.failingCommit === true &&
      (options.failTimes === undefined || asked <= options.failTimes)
    );
  };
};

/**
 * `Code` answering from fixed state: the repo at /repo, its branches and how they began. A start
 * is recorded; no git is made.
 */
const codeOver = (state: FakeCode, startsAsked: SliceStartAsked[]): Code => {
  const branches = new Map(Object.entries(state.branches ?? {}));
  const starts = new Map(Object.entries(state.starts ?? {}));
  return {
    repoIdentity: () => Promise.resolve(ROOT_COMMIT),
    repoRoot: () => Promise.resolve(path("/repo")),
    whereWorkStarts: (_cwd, onto) => Promise.resolve(branches.get(onto) ?? null),
    sliceStart: (_cwd, branch, onto) => {
      const given = starts.get(branch);
      if (given !== undefined) {
        return Promise.resolve(given);
      }
      if (!branches.has(branch)) {
        return Promise.resolve({ kind: "missing" });
      }
      return Promise.resolve(branches.has(onto) ? { kind: "empty" } : { kind: "onto-missing" });
    },
    holds: (_cwd, branch, file) => Promise.resolve((state.holding?.[branch] ?? []).includes(file)),
    hashOf: (_cwd, text) => Promise.resolve(gitBlobOf(text)),
    startSlice: (_cwd, asked) => {
      startsAsked.push(asked);
      return Promise.resolve();
    },
    hasUncommitted: () => Promise.resolve(state.uncommitted ?? false),
    landed: landedOver(state.landed, state.landedAsked),
  };
};

const folderOrNull = (raw: string | undefined): StoreFolder | null =>
  raw === undefined ? null : storeFolderSchema.parse(raw);

/** Stores in memory, SQLite's rows and Evolu's kept apart, a failing one failing as `options` say. */
const factsOver = (
  options: FakeOptions,
  rows: Fake["rows"],
  opened: Opened[],
): Omit<Context["facts"], LayoutPorts> => {
  const refused = { sqlite: 0, evolu: 0 };
  const open = (kind: "sqlite" | "evolu", author: Agent) => {
    const store = memoryStore(FACTS, rows[kind], author);
    return options.failing === kind
      ? {
          ...store,
          write: (facts: Parameters<typeof store.write>[0]) => {
            if (facts.length < (options.failAtFact ?? 1)) {
              return store.write(facts);
            }
            refused[kind] += 1;
            return options.failTimes === undefined || refused[kind] <= options.failTimes
              ? Promise.reject(new Error("disk full"))
              : store.write(facts);
          },
        }
      : store;
  };
  const commitFails = commitFailing(options);
  const sqliteAs = (author: Agent) => heldOver(open("sqlite", author), rows.sqlite, commitFails);
  return {
    open: (judged, choice) => {
      opened.push({ folder: judged.folder, choice });
      const { kind, author } = choice;
      // parityOver opens parity over these; a reader reads Evolu's rows, as every author's are here.
      return Promise.resolve(kind === "sqlite" ? sqliteAs(author) : open("evolu", author));
    },
    openSqlite: (judged, author) => {
      opened.push({ folder: judged.folder, choice: { kind: "sqlite", author } });
      return Promise.resolve(sqliteAs(author));
    },
    // Every author's Evolu rows are kept together here: a reader reads them all, as `authors` names.
    authorsIn: () => Promise.resolve((options.authors ?? []).map((raw) => agentSchema.parse(raw))),
    serveRelay: (_folder, _port, started) => {
      started(relayAddressSchema.parse("ws://localhost:4398/"));
      return Promise.resolve();
    },
  };
};

/** A context of fakes: files in memory, git answering from fixed state, stores in memory. */
export const fakeContext = (options: FakeOptions = {}): Fake => {
  const say: Say = (said, { within = null } = {}) => {
    const words = formatMessage(said, { quotes: false });
    return shownWords(
      options.marked === true && within !== null ? `<${within}>${words}</${within}>` : words,
    );
  };
  const files = new Map(Object.entries(options.files ?? {}));
  const printed: ShownWords[] = [];
  const printedError: ShownWords[] = [];
  const opened: Opened[] = [];
  const rows = {
    sqlite: new Map<FactId, Row<DalboFacts>>(),
    evolu: new Map<FactId, Row<DalboFacts>>(),
  };
  const clock = [...(options.clock ?? [0])];
  const startsAsked: SliceStartAsked[] = [];
  const folder = fakeLayout(options);
  const ctx: Context = {
    processes: {
      run: (): Promise<ProcessOutput> => Promise.reject(new Error("the fake runs no processes")),
    },
    files: filesOver(files, options.readOnly, options.links),
    code: codeOver(options.code ?? {}, startsAsked),
    facts: parityOver({ ...factsOver(options, rows, opened), ...folder.facts }),
    now: () => (clock.length > 1 ? (clock.shift() ?? 0) : (clock[0] ?? 0)),
    env: {
      home: path("/home/me"),
      dalboFolder: path("/repo/packages/dalbo"),
      storeDir: folderOrNull(options.storeDir),
      testStoreDir: folderOrNull(options.testStoreDir),
      node: nodeVersionSchema.parse(options.node ?? "26.14.0"),
      author: options.author === undefined ? null : envValueSchema.parse(options.author),
      store: options.store === undefined ? null : envValueSchema.parse(options.store),
    },
    print: (words) => {
      printed.push(words);
    },
    printError: (words) => {
      printedError.push(words);
    },
    paint: (style, words) =>
      options.marked === true ? shownWords(`<${style}>${words}</${style}>`) : words,
    say,
    sayError: options.sayError ?? say,
    timings: { report: () => null },
    ask: folder.ask,
  };
  return { ctx, printed, printedError, opened, rows, startsAsked, files, layout: folder.layout };
};

/** A fact put in both stores' rows, as `DevParityStore` writes it, so they agree. */
export const seedBoth = (
  rows: Fake["rows"],
  fact: FactOf<DalboFacts>,
  author: Agent | null,
): void => {
  rows.sqlite.set(factId(fact), { fact, author });
  rows.evolu.set(factId(fact), { fact, author });
};

/** A pnpm workspace at /repo, with a root package.json named `name` (none when null). */
export const workspaceFiles = (
  name: string | null = "dalbo-mono-repo",
): Record<string, string> => ({
  "/repo/pnpm-workspace.yaml": "packages:\n  - packages/*\n",
  "/repo/packages/p/package.json": JSON.stringify({ name: "p" }),
  ...(name === null ? {} : { "/repo/package.json": JSON.stringify({ name }) }),
});
