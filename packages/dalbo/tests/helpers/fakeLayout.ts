import { shownWords } from "dalbo-brands";
import type { ShownWords } from "dalbo-brands";
import type { Ask, Facts } from "../../src/adapters/ports.ts";
import type { StoreConfig } from "../../src/facts/layout/config.ts";
import { readConfig } from "../../src/facts/layout/configRead.ts";
import type { Kept } from "../../src/facts/layout/setUp.ts";
import { madeStoreOf, type StoreSeen } from "../../src/facts/layout/version.ts";
import { type StoreFolder, STORE_FILES, storeFolderSchema } from "../../src/facts/storeWhere.ts";
import { configOf, VERSION_1 } from "./storeConfigs.ts";

/**
 * A store folder in memory, for the unit tests of what reads and sets one up (slice-003a2c): what
 * `look` finds, the lock, the stores made and the config written; and the person `ask` asks.
 */
export interface FakeLayoutOptions {
  /** What's in the store folder: set up as the pair at version 1 unless given. */
  readonly seen?: StoreSeen;
  /** Another dalbo holds the lock past the wait. */
  readonly locked?: true;
  /** Run inside the lock, before the second look: another `init`, say. */
  readonly underLock?: (layout: FakeLayout) => void;
  /** Answers to `ask`, in order; given, there's a terminal, and none left is refused. */
  readonly answers?: readonly string[];
}

/** The ports of `Facts` the fake folder answers. */
export type LayoutPorts = "known" | "look" | "holdingLock" | "make" | "fillSqlite" | "writeConfig";

/** What the fake folder did, for a test to see. */
export interface FakeLayout {
  seen: StoreSeen;
  /** How many times the folder was looked at. */
  looks: number;
  readonly made: Kept[];
  /** Each lost SQLite file filled: begun, and whether it was put in its place. */
  readonly filled: ("begun" | "done")[];
  readonly written: StoreConfig[];
  readonly asked: { readonly question: ShownWords; readonly choices: readonly ShownWords[] }[];
}

/** The fake repo: its first commit's start, as the fake `Code` gives it, and its package's name. */
export const FAKE_REPO = { id: "0123456789ab", name: "dalbo-mono-repo" };

/** The pair, set up at version 1 for the fake repo: what most commands' tests run on. */
export const SET_UP: StoreSeen = {
  config: readConfig(JSON.stringify(configOf("parity", FAKE_REPO))),
  sqlite: { migrations: VERSION_1 },
  evolu: "there",
};

/** The person asked: answering what's given, in order; given none, there's no terminal. */
const fakeAsk = (given: readonly string[] | undefined, layout: FakeLayout): Ask => {
  const answers = [...(given ?? [])];
  return {
    inTerminal: given !== undefined,
    choose: (question, choices) => {
      layout.asked.push({ question, choices: choices.map((choice) => choice.words) });
      const wanted = answers.shift();
      const answer = choices.find((choice) => choice.value === wanted);
      return answer === undefined
        ? Promise.reject(new Error("the fake was asked, and given no answer it offers"))
        : Promise.resolve(answer.value);
    },
  };
};

/** A lost SQLite file filled: begun, then done, the folder's SQLite current once it is. */
const fakeFill =
  (layout: FakeLayout): Facts["fillSqlite"] =>
  (folder) => {
    layout.filled.push("begun");
    return Promise.resolve({
      store: madeStoreOf(storeFolderSchema.parse(`${folder}/${STORE_FILES.filling}`)),
      done: () => {
        layout.filled.push("done");
        layout.seen = { ...layout.seen, sqlite: { migrations: VERSION_1 } };
        return Promise.resolve();
      },
    });
  };

/** The fake folder's part of `Facts`, its `Ask`, and what they did. */
export const fakeLayout = (
  options: FakeLayoutOptions,
): {
  readonly facts: Pick<Facts, LayoutPorts>;
  readonly ask: Ask;
  readonly layout: FakeLayout;
} => {
  const layout: FakeLayout = {
    seen: options.seen ?? SET_UP,
    looks: 0,
    made: [],
    filled: [],
    written: [],
    asked: [],
  };
  return {
    layout,
    facts: {
      known: VERSION_1,
      look: () => {
        layout.looks += 1;
        return Promise.resolve(layout.seen);
      },
      holdingLock: async <R>(_folder: StoreFolder, body: () => Promise<R>) => {
        if (options.locked === true) return { held: false };
        options.underLock?.(layout);
        return { held: true, value: await body() };
      },
      make: (_folder, store) => {
        layout.made.push(store);
        layout.seen = {
          ...layout.seen,
          ...(store === "sqlite" ? { sqlite: { migrations: VERSION_1 } } : { evolu: "there" }),
        };
        return Promise.resolve();
      },
      fillSqlite: fakeFill(layout),
      writeConfig: (_folder, config) => {
        layout.written.push(config);
        layout.seen = { ...layout.seen, config: readConfig(JSON.stringify(config)) };
        return Promise.resolve();
      },
    },
    ask: fakeAsk(options.answers, layout),
  };
};

export const NOTHING: StoreSeen = { config: { is: "none" }, sqlite: "absent", evolu: "absent" };
export const asked = (words: string): ShownWords => shownWords(words);
