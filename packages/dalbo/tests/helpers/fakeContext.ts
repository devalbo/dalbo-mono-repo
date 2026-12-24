import { JUST_BUILT } from "../../src/commands/store/judged.ts";
import { type ShownWords, shownWords } from "dalbo-brands";
import type { Context, Say, SliceStartAsked, StoreChoice } from "../../src/adapters/ports.ts";
import { envValueSchema } from "../../src/adapters/ports.ts";
import type {
  Agent,
  DalboFacts,
  FactId,
  FactOf,
  FilePath,
  StoreFolder,
  Written,
} from "dalbo-facts";
import {
  filePathSchema,
  FACTS,
  relayAddressSchema,
  JSONL_FS,
  storeFolderSchema,
  agentSchema,
} from "dalbo-facts";
import type { JsonStore } from "dalbo-store-json";
import type { JudgedStore } from "../../src/facts/layout/version.ts";
import type { Row } from "dalbo-facts/shared-test";
import { idOf, commitFailing, heldOver, memoryStore, wsAt } from "dalbo-facts/shared-test";
import {
  type FakeLayout,
  fakeLayout,
  type FakeLayoutOptions,
  type LayoutPorts,
} from "./fakeLayout.ts";
import { filesOver } from "./fakeFiles.ts";
import { codeOver, type FakeCode } from "./fakeCode.ts";
import { withoutProcesses } from "./git/scriptedGit.ts";
import { jsonStorage } from "./jsonStores.ts";
import { type JsonStorage } from "dalbo-store-json/shared-test";
import { importingIn } from "./jsonImporting.ts";
import { parityOver } from "../../src/adapters/parity.ts";
import { nodeVersionSchema } from "../../src/commands/nodeVersion.ts";
import { formatMessage } from "@optique/core/message";
import type { ContextLockTimes } from "../../src/recording/usage/lockTimings.contract.ts";

export { type FakeCode, gitBlobOf } from "./fakeCode.ts";

/** Paths as a test writes them, branded. */
export const path = (raw: string): FilePath => filePathSchema.parse(raw);

/** Unless given: stderr's said as the rest is, and there's no terminal. */
type GivenAsIs = ContextLockTimes & Pick<Context, "sayError" | "terminalAcross">;
export interface FakeOptions extends FakeLayoutOptions, Partial<GivenAsIs> {
  /** Files by path, as text. */
  readonly files?: Readonly<Record<string, string>>;
  readonly storeDir?: string;
  /** Links in the files, each one's path to where it points: followed by `realPath`. */
  readonly links?: Readonly<Record<string, string>>;
  readonly testStoreDir?: string;
  /** Processes still running, by pid, beside the fake's own (`FAKE_PID`); every other is gone. */
  readonly running?: readonly number[];
  /** Successive clock readings; the last repeats. */
  readonly clock?: readonly number[];
  /** A kind of store whose writes fail, as a full disk would make them. */
  readonly failing?: "sqlite" | "evolu";
  /** How many writes it refuses before taking them again, as a disk freed; always unless given. */
  readonly failTimes?: number;
  /** The fact of a write the failing store refuses, from 1 (the first unless given), keeping none of it; fewer are taken. */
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
  /** `DALBO_CLANKER`, unset when left out. */
  readonly clanker?: string;
  /** `DALBO_MACHINE`; not set unless given. */
  readonly machine?: string;
  /** The Node running, as `26.14.0` (the default). */
  readonly node?: string;
  /** Styled words marked `<style>…</style>`, to see what's styled how; plain unless said. */
  readonly marked?: boolean;
}

/** A store opened through the fake: where, and as which choice. */
export interface Opened {
  readonly folder: StoreFolder;
  /** What was chosen; SQLite and the JSON store opened for parity take no relay. */
  readonly choice:
    | StoreChoice
    | { readonly kind: "sqlite" | typeof JSONL_FS; readonly author: Agent };
}

export interface Fake {
  readonly ctx: Context;
  readonly printed: ShownWords[];
  readonly layout: FakeLayout;
  /** What was printed on stderr. */
  readonly printedError: ShownWords[];
  /** Each store opened, in order. */
  readonly opened: Opened[];
  /** SQLite's rows, and Evolu's: every author's database together, as no relay keeps them apart. */
  readonly rows: {
    readonly sqlite: Map<FactId, Row<DalboFacts>>;
    readonly evolu: Map<FactId, Row<DalboFacts>>;
  };
  /** The JSON store's files, lock and words, in memory, at whatever root is judged (slice-003a3). */
  readonly json: JsonStorage;
  /** Each slice's branch `Code` was asked to make, in order. */
  readonly startsAsked: SliceStartAsked[];
  /** The files, by path, as text: those given, and those written. */
  readonly files: Map<string, string>;
  /** The files written as bytes, by path. */
  readonly bytes: Map<string, Uint8Array>;
}

const folderOrNull = (raw: string | undefined): StoreFolder | null =>
  raw === undefined ? null : storeFolderSchema.parse(raw);

/** The relay, served nowhere: said started at once, and stopped. */
const servedRelay: Context["facts"]["serveRelay"] = (_folder, _port, started) => {
  started(relayAddressSchema.parse(wsAt("localhost:4398/")));
  return Promise.resolve();
};

/** The JSON store in memory, at the root judged, under the judged folder's lock (slice-003a3). */
const jsonOpened = (
  json: JsonStorage,
  judged: JudgedStore,
  { author, held, stillCurrent }: Pick<StoreChoice, "author" | "held" | "stillCurrent">,
): Promise<JsonStore<DalboFacts>> => {
  const root = judged.jsonRoot;
  return root === null
    ? Promise.reject(new Error("the fake opens the JSON store only at a judged root"))
    : json.open(author, { held, stillCurrent, at: { root, lockFolder: judged.folder } });
};

/** Opens SQLite's rows or Evolu's as a store in memory, the failing one failing as `options` say. */
const openerOver = (options: FakeOptions, rows: Fake["rows"]) => {
  const refused = { sqlite: 0, evolu: 0 };
  return (kind: "sqlite" | "evolu", author: Agent) => {
    const store = memoryStore(FACTS, rows[kind], author, { ownRowsOnly: kind === "evolu" });
    // A write or a keep of `failAtFact` or more refused, `failTimes` times, or every time.
    const failingOr = <R extends readonly unknown[]>(
      given: R,
      run: (given: R) => Promise<Written>,
    ): Promise<Written> => {
      if (given.length < (options.failAtFact ?? 1)) {
        return run(given);
      }
      refused[kind] += 1;
      return options.failTimes === undefined || refused[kind] <= options.failTimes
        ? Promise.reject(new Error("disk full"))
        : run(given);
    };
    return options.failing === kind
      ? {
          ...store,
          write: (facts: Parameters<typeof store.write>[0]) => failingOr(facts, store.write),
          keep: (kept: Parameters<typeof store.keep>[0]) => failingOr(kept, store.keep),
        }
      : store;
  };
};

/** Stores in memory, SQLite's rows and Evolu's kept apart, a failing one failing as `options` say. */
const factsOver = (
  options: FakeOptions,
  { rows, json }: Pick<Fake, "rows" | "json">,
  opened: Opened[],
): Omit<Context["facts"], LayoutPorts> => {
  const noted = (judged: JudgedStore, choice: Opened["choice"]): void => {
    opened.push({ folder: judged.folder, choice });
  };
  const open = openerOver(options, rows);
  const commitFails = commitFailing(options.failingCommit === true, options.failTimes);
  const sqliteAs = (author: Agent) => heldOver(open("sqlite", author), rows.sqlite, commitFails);
  return {
    open: (judged, choice) => {
      noted(judged, choice);
      const { kind, author } = choice;
      if (kind === JSONL_FS) return jsonOpened(json, judged, choice);
      // parityOver opens parity over these; a reader reads Evolu's rows, as every author's are here.
      return Promise.resolve(kind === "sqlite" ? sqliteAs(author) : open("evolu", author));
    },
    openJson: (judged, as) => {
      noted(judged, { kind: JSONL_FS, author: as.author });
      return jsonOpened(json, judged, as);
    },
    openEvolu: (judged, { author, relay }) => {
      noted(judged, { kind: "evolu", author, relay, held: null, stillCurrent: JUST_BUILT });
      return Promise.resolve(open("evolu", author));
    },
    openSqlite: (judged, author) => {
      noted(judged, { kind: "sqlite", author });
      return Promise.resolve(sqliteAs(author));
    },
    // Every author's Evolu rows are kept together here: a reader reads them all, as `authors` names.
    authorsIn: () => Promise.resolve((options.authors ?? []).map((raw) => agentSchema.parse(raw))),
    serveRelay: servedRelay,
  };
};

/** Words said as dalbo says them; marked with their style's name when `options.marked`. */
const sayOver =
  (options: FakeOptions): Say =>
  (said, { within = null } = {}) => {
    const words = formatMessage(said, { quotes: false });
    return shownWords(
      options.marked === true && within !== null ? `<${within}>${words}</${within}>` : words,
    );
  };

/** The fake's environment: a home, dalbo's folder, and what `options` sets. */
const envOf = (options: FakeOptions): Context["env"] => ({
  home: path("/home/me"),
  dalboFolder: path("/repo/packages/dalbo"),
  storeDir: folderOrNull(options.storeDir),
  testStoreDir: folderOrNull(options.testStoreDir),
  node: nodeVersionSchema.parse(options.node ?? "26.14.0"),
  author: options.author === undefined ? null : envValueSchema.parse(options.author),
  store: options.store === undefined ? null : envValueSchema.parse(options.store),
  testNow: null,
  machine: options.machine === undefined ? null : envValueSchema.parse(options.machine),
  clanker: options.clanker === undefined ? null : envValueSchema.parse(options.clanker),
});

const inMemory = () => new Map<FactId, Row<DalboFacts>>();

/** A context of fakes: files in memory, git answering from fixed state, stores in memory. */
export const fakeContext = (options: FakeOptions = {}): Fake => {
  const say = sayOver(options);
  const files = new Map(Object.entries(options.files ?? {}));
  const bytes = new Map<string, Uint8Array>();
  const [printed, printedError]: [ShownWords[], ShownWords[]] = [[], []];
  const opened: Opened[] = [];
  const rows = { sqlite: inMemory(), evolu: inMemory() };
  const json = jsonStorage();
  const clock = [...(options.clock ?? [0])];
  const startsAsked: SliceStartAsked[] = [];
  const folder = fakeLayout(options, json.lock.port);
  const ctx: Context = {
    ...withoutProcesses(options.running),
    files: filesOver(files, options.readOnly, options.links, bytes),
    code: codeOver(options.code ?? {}, startsAsked),
    facts: parityOver({
      ...factsOver(options, { rows, json }, opened),
      ...importingIn(folder.facts, json),
    }),
    now: () => (clock.length > 1 ? (clock.shift() ?? 0) : (clock[0] ?? 0)),
    env: envOf(options),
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
    terminalAcross: options.terminalAcross ?? null,
    timings: { report: () => null },
    lockTimes: options.lockTimes ?? { take: () => [] },
    ask: folder.ask,
  };
  return {
    ctx,
    printed,
    printedError,
    opened,
    rows,
    json,
    startsAsked,
    files,
    bytes,
    layout: folder.layout,
  };
};

/** A fact put in both stores' rows, as `DevParityStore` writes it, so they agree. */
export const seedBoth = (
  rows: Fake["rows"],
  fact: FactOf<DalboFacts>,
  author: Agent | null,
): void => {
  rows.sqlite.set(idOf(fact, author), { fact, author });
  rows.evolu.set(idOf(fact, author), { fact, author });
};

/** A pnpm workspace at /repo, with a root package.json named `name` (none when null). */
export const workspaceFiles = (
  name: string | null = "dalbo-mono-repo",
): Record<string, string> => ({
  "/repo/pnpm-workspace.yaml": "packages:\n  - packages/*\n",
  "/repo/packages/p/package.json": JSON.stringify({ name: "p" }),
  ...(name === null ? {} : { "/repo/package.json": JSON.stringify({ name }) }),
});
