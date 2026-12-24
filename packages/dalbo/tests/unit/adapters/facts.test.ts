import { JUST_BUILT } from "../../../src/commands/store/judged.ts";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { formatMessage, type Message } from "@optique/core/message";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { parityOver } from "../../../src/adapters/parity.ts";
import { factsOver, untilStopped } from "../../../src/adapters/facts.ts";
import {
  type RelayAddress,
  relayAddressSchema,
  agentSchema,
  defaultLabelsBlob,
  JSONL_FS,
  STORE_FILES,
  type StoreFolder,
  storeFolderSchema,
} from "dalbo-facts";
import { jsonRootSchema } from "dalbo-store-json";
import { sliceAddedFact, wsAt } from "dalbo-facts/shared-test";
import { factsGiven } from "../../../shared-test/opening.ts";
import { judgedAt } from "../../helpers/storeFiles.ts";
import { fakeContext } from "../../helpers/fakeContext.ts";
import { configOf } from "../../helpers/storeConfigs.ts";
import {
  migrationNameSchema,
  type StoreConfig,
  storeConfigSchema,
} from "../../../src/facts/layout/config.ts";
import { judgedStoreOf } from "../../../src/facts/layout/version.ts";
import { makeVersionOne } from "../../helpers/older/versionOne.ts";
import { tempFolder } from "dalbo-vitest-preset";

type Signal = "SIGINT" | "SIGTERM";

/** A process the test signals: each listener hears its signal once. */
const stopper = () => {
  const listeners: { readonly signal: Signal; readonly listener: () => void }[] = [];
  const once = (signal: Signal, listener: () => void) => {
    listeners.push({ signal, listener });
  };
  const emit = (signal: Signal) => {
    for (const heard of listeners.filter((entry) => entry.signal === signal)) {
      heard.listener();
    }
  };
  return { once, emit };
};

const freshFolder = (): Promise<StoreFolder> =>
  Promise.resolve(storeFolderSchema.parse(join(tempFolder("dalbo-facts-"), "store")));

describe("untilStopped", () => {
  it.each(["SIGINT", "SIGTERM"] as const)("resolves on %s", async (signal) => {
    const { once, emit } = stopper();
    const stopped = untilStopped({ once });
    emit(signal);
    await expect(stopped).resolves.toBeUndefined();
  });
});

describe("factsOver", () => {
  it("opens SQLite as dalbo-db.sqlite in the folder, making the folder", async () => {
    const store = await factsOver(factsGiven({ stopper: stopper() })).open(
      await judgedAt(await freshFolder()),
      {
        kind: "sqlite",
        author: agentSchema.parse("agent-a"),
        relay: relayAddressSchema.parse(wsAt("localhost:9/")),
        held: null,
        stillCurrent: JUST_BUILT,
      },
    );
    expect(await store.write([sliceAddedFact()])).toMatchObject({ written: 1, skipped: 0 });
    await store[Symbol.asyncDispose]();
  });

  it("opens Evolu with a test's wait for its relay, given one (slice-022a, A17)", async () => {
    const store = await factsOver(factsGiven({ stopper: stopper(), syncWaitMs: 300 })).open(
      await judgedAt(await freshFolder()),
      {
        kind: "evolu",
        author: agentSchema.parse("agent-a"),
        relay: relayAddressSchema.parse(wsAt("localhost:9/")),
        held: null,
        stillCurrent: JUST_BUILT,
      },
    );
    expect(await store.list("sliceAdded")).toEqual([]);
    await store[Symbol.asyncDispose]();
  });

  it("opens Evolu as an author, on the relay it serves", async () => {
    const folder = await freshFolder();
    const { once, emit } = stopper();
    const facts = factsOver(factsGiven({ stopper: { once } }));
    const address = await new Promise<RelayAddress>((resolve) => {
      void facts.serveRelay(folder, 0, resolve);
    });
    const store = await facts.open(await judgedAt(folder), {
      kind: "evolu",
      author: agentSchema.parse("agent-a"),
      relay: address,
      held: null,
      stillCurrent: JUST_BUILT,
    });
    expect(await store.write([sliceAddedFact()])).toMatchObject({ written: 1, skipped: 0 });
    await store[Symbol.asyncDispose]();
    emit("SIGTERM");
  });
});

describe("factsOver, under parityOver (slice-002a2)", () => {
  it("opens parity over both, through parityOver, its facts in each (slice-002a2)", async () => {
    const folder = await freshFolder();
    const facts = parityOver(factsOver(factsGiven({ stopper: stopper() })));
    const choice = {
      author: agentSchema.parse("agent-a"),
      relay: relayAddressSchema.parse(wsAt("localhost:9/")),
      held: null,
      stillCurrent: JUST_BUILT,
    };
    const parity = await facts.open(await judgedAt(folder), { kind: "parity", ...choice });
    expect(await parity.write([sliceAddedFact()])).toMatchObject({ written: 1, skipped: 0 });
    await parity[Symbol.asyncDispose]();
    for (const kind of ["sqlite", "evolu"] as const) {
      const one = await facts.open(await judgedAt(folder), { kind, ...choice });
      expect(await one.list("sliceAdded")).toHaveLength(1);
      await one[Symbol.asyncDispose]();
    }
    expect(await facts.authorsIn(await judgedAt(folder))).toEqual(["agent-a"]);
    const reader = await facts.open(await judgedAt(folder), { kind: "reader", ...choice });
    expect(await reader.list("sliceAdded")).toHaveLength(1);
    await reader[Symbol.asyncDispose]();
    await expect(
      factsOver(factsGiven({ stopper: stopper() })).open(await judgedAt(folder), {
        kind: "parity",
        ...choice,
      }),
    ).rejects.toThrow("parity is opened over the stores, by parityOver");
  });
});

describe("parityOver, over two of the three (slice-003a3, Design 5)", () => {
  it.each([["sqlite"], ["evolu"]] as const)(
    "opens %s and the JSON store, as the config names them, and no third",
    async (beside) => {
      const { ctx, opened } = fakeContext();
      const trio = configOf("trio");
      const stores = [
        ...trio.stores.filter(({ type }) => type === beside || type === JSONL_FS),
        { id: "parity", type: "parity", config: { stores: [beside, JSONL_FS] } },
      ];
      const config = storeConfigSchema.parse({ ...trio, stores });
      const judged = judgedStoreOf(await freshFolder(), { is: "current" }, config);
      const pair = await ctx.facts.open(judged, { ...JSON_CHOICE, kind: "parity" });
      expect(await pair.write([sliceAddedFact()])).toMatchObject({ written: 1 });
      expect(opened.map(({ choice }) => choice.kind)).toEqual([JSONL_FS, beside]);
    },
  );
});

/** The trio's config, its JSON store's root `root`. */
const trioAt = (root: string): StoreConfig => {
  const config = configOf("trio");
  return storeConfigSchema.parse({
    ...config,
    stores: config.stores.map((entry) =>
      entry.type === JSONL_FS ? { ...entry, config: { root } } : entry,
    ),
  });
};
const JSON_CHOICE = {
  kind: JSONL_FS,
  author: agentSchema.parse("agent-a"),
  relay: relayAddressSchema.parse(wsAt("localhost:9/")),
  held: null,
  stillCurrent: JUST_BUILT,
} as const;

describe("factsOver, under parityOver: the trio (slice-003a3, Design 5)", () => {
  it("opens the three on this machine, a fact in each, under the folder's lock", async () => {
    const folder = await freshFolder();
    await judgedAt(folder);
    const judged = judgedStoreOf(
      folder,
      { is: "current" },
      trioAt(join(folder, "..", "records-trio")),
    );
    const facts = parityOver(factsOver(factsGiven({ stopper: stopper() })));
    const trio = await facts.open(judged, { ...JSON_CHOICE, kind: "parity" });
    expect(await trio.exclusive(() => trio.write([sliceAddedFact()]))).toMatchObject({
      written: 1,
    });
    expect(await trio.list("sliceAdded")).toHaveLength(1);
    await trio[Symbol.asyncDispose]();
    for (const kind of ["sqlite", "evolu", JSONL_FS] as const) {
      const one = await facts.open(judged, { ...JSON_CHOICE, kind });
      expect(await one.list("sliceAdded")).toHaveLength(1);
      await one[Symbol.asyncDispose]();
    }
  });
});

describe("factsOver, the workspace's config (slice-043)", () => {
  it("reads its flag from config.json there, keeping a copy in the store's folder (slice-043)", async () => {
    const folder = await freshFolder();
    const root = join(folder, "..", "records");
    await mkdir(root, { recursive: true });
    await writeFile(join(root, "config.json"), '{ "featureFlags": { "messagePages": false } }');
    const judged = judgedStoreOf(folder, { is: "current" }, trioAt(root));
    const facts = factsOver(factsGiven({ stopper: stopper() }));
    await using store = await facts.openJson(judged, JSON_CHOICE);
    expect((await store.everyPage(true)).messagePages).toBe(false);
    expect(await readFile(join(folder, STORE_FILES.configBackup), "utf8")).toContain("false");
    expect(await facts.configOf(folder)).toEqual({ is: "none" });
  });
});

describe("factsOver, the JSON store (slice-003a3, chosen 9)", () => {
  it("opens it at the root its judged config names, its lock the store folder's", async () => {
    const folder = await freshFolder();
    await mkdir(folder, { recursive: true });
    const root = join(folder, "..", "records");
    const judged = judgedStoreOf(folder, { is: "current" }, trioAt(root));
    const store = await factsOver(factsGiven({ stopper: stopper() })).open(judged, JSON_CHOICE);
    const fact = sliceAddedFact();
    expect(await store.write([fact])).toMatchObject({ written: 1 });
    const log = join(root, "store", "slices", fact.sliceId, "slice.log.jsonl");
    expect(await readFile(log, "utf8")).toContain(`"sliceId":"${fact.sliceId}"`);
    await store[Symbol.asyncDispose]();
  });

  it("says a torn last line through what it's given, once a command however often it's read", async () => {
    const folder = await freshFolder();
    await mkdir(folder, { recursive: true });
    const root = join(folder, "..", "records");
    const judged = judgedStoreOf(folder, { is: "current" }, trioAt(root));
    const said: Message[] = [];
    const facts = factsOver(
      factsGiven({
        said: (words) => {
          said.push(words);
        },
      }),
    );
    await mkdir(join(root, "store", "agents"), { recursive: true });
    await writeFile(join(root, "store", "agents", "agents.log.jsonl"), '{"type":"agen');
    const store = await facts.open(judged, JSON_CHOICE);
    expect(await store.list("agentAdded")).toEqual([]);
    expect(await store.list("agentAdded")).toEqual([]);
    const again = await facts.openJson(judged, JSON_CHOICE);
    expect(await again.list("agentAdded")).toEqual([]);
    expect(said.map((words) => formatMessage(words, { quotes: false }))).toEqual([
      "dalbo: store/agents/agents.log.jsonl: its last line was torn, a write stopped partway; dropped (13 bytes)",
    ]);
  });

  it("refuses it where the judged config names no JSON store", async () => {
    const judged = judgedStoreOf(await freshFolder(), { is: "current" }, configOf("parity"));
    await expect(
      factsOver(factsGiven({ stopper: stopper() })).open(judged, JSON_CHOICE),
    ).rejects.toThrow("the JSON store is opened only at a root its judged config names");
  });
});

describe("factsOver, for facts migrate on the JSON store (slice-012c, Design 7, A)", () => {
  it("rewrites its logs' old rows for facts migrate, refusing a line not a row (slice-012c, A, R8)", async () => {
    const root = jsonRootSchema.parse(join(await freshFolder(), "records"));
    const facts = factsOver(factsGiven({ stopper: stopper() }));
    const by = {
      runner: agentSchema.parse("cl-vk7"),
      migration: migrationNameSchema.parse("20261220162356_facts"),
      labelsBlob: await defaultLabelsBlob(),
    };
    expect((await facts.rewriteJson(root, by)).gone).toEqual([]);
    await mkdir(join(root, "store", "agents"), { recursive: true });
    await writeFile(join(root, "store", "agents", "agents.log.jsonl"), '{"type":"slikAnswers"}\n');
    await expect(facts.rewriteJson(root, by)).rejects.toMatchObject({
      log: "store/agents/agents.log.jsonl",
      line: 1,
    });
  });
});

describe("factsOver, for facts migrate's rebuild (slice-003a2a)", () => {
  it("reads a version-1 store by its kind, each from its own file in the folder", async () => {
    const folder = await freshFolder();
    await makeVersionOne(folder, "parity", relayAddressSchema.parse(wsAt("localhost:9/")));
    const facts = factsOver(factsGiven({ stopper: stopper() }));
    for (const store of ["sqlite", "evolu"] as const) {
      const old = await facts.readOld(folder, store);
      expect(old.slice.map(({ slice }) => slice).toSorted()).toEqual(["slice-001", "slice-002"]);
    }
    expect(facts.rebuilding(folder).at).toBe(join(folder, "dalbo-store-migrating"));
  });
});
