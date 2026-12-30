import { JUST_BUILT } from "#src/commands/store/judged.ts";
import {
  agentSchema,
  relayAddressSchema,
  type sliceIdSchema,
  storeFolderSchema,
} from "dalbo-facts";
import { describe, expect, it, vi } from "vitest";
import type { z } from "zod";
import type { FactsApart } from "#src/adapters/folderPorts.ts";
import { compileCacheState } from "#src/adapters/node/compileCache/compileCache.ts";
import { NO_TIMINGS, timingOn, withCompileCache } from "#src/adapters/timings/timings.ts";
import { judgedStoreOf } from "#src/facts/layout/version.ts";
import { fakeContext } from "#tests/helpers/fakeContext.ts";
import { idOf, sliceAddedFact, wsAt } from "dalbo-facts/shared-test";
import { configOf, THIS_REPO, newest } from "#tests/helpers/storeConfigs.ts";
import { stepping } from "./given.ts";

/**
 * dalbo's own timings (slice-002a1's plan, Design 1), on a clock that steps 2 ms a reading, over the
 * fake's stores and processes that answer at once.
 */

const FOLDER = storeFolderSchema.parse("/store");
const JUDGED = judgedStoreOf(FOLDER, { is: "current" }, configOf("parity", THIS_REPO, newest));
/** Node's own word for a cache that's off. */
const NO_FOLDER: Parameters<typeof compileCacheState>[0] = undefined;
describe("dalbo's own timings", () => {
  it("say nothing when they aren't asked for", () => {
    // Act, Assert
    expect(NO_TIMINGS.report()).toBeNull();
  });

  it("say last whether Node's compile cache was on, and nothing when they aren't asked for", () => {
    // Arrange
    const { timings } = timingOn(stepping());

    // Act, Assert
    expect(withCompileCache(timings, compileCacheState("/cache")).report()).toBe(
      "dalbo: timings, in ms, 2.0 in all:\n  compile cache: on",
    );
    expect(withCompileCache(timings, compileCacheState(NO_FOLDER)).report()).toMatch(
      /\n {2}compile cache: off$/u,
    );
    expect(withCompileCache(NO_TIMINGS, compileCacheState("/cache")).report()).toBeNull();
  });
});

describe("dalbo's own timings, by store", () => {
  it("time each store's open, writes, lists and close apart, and pass the rest through", async () => {
    // Arrange
    const timing = timingOn(stepping());
    const facts: FactsApart = timing.facts(fakeContext({}).ctx.facts);
    const store = await facts.open(JUDGED, {
      kind: "sqlite",
      author: agentSchema.parse("agent-a"),
      relay: relayAddressSchema.parse(wsAt("localhost:9/")),
      held: null,
      stillCurrent: JUST_BUILT,
    });

    // Act
    await store.write([sliceAddedFact({})]);
    await store.write([sliceAddedFact({})]);

    // Act, Assert
    await expect(store.list("sliceAdded")).resolves.toHaveLength(1);
    await expect(store.exclusive(() => Promise.resolve("held"))).resolves.toBe("held");
    await store[Symbol.asyncDispose]();

    // Arrange
    const started = vi.fn<Parameters<FactsApart["serveRelay"]>[2]>();

    // Act
    await facts.serveRelay(FOLDER, 4398, started);

    // Assert
    expect(started.mock.calls).toStrictEqual([[wsAt("localhost:4398/")]]);

    // Act, Assert
    const every = await facts.everyRow(JUDGED, "evolu");
    await expect(every.list("sliceAdded")).resolves.toStrictEqual([]);

    // Assert
    expect(timing.timings.report()).toBe(
      [
        "dalbo: timings, in ms, 22.0 in all:",
        "  sqlite open  2.0",
        "  sqlite write ×2  4.0",
        "  sqlite list sliceAdded  2.0",
        "  sqlite close  2.0",
      ].join("\n"),
    );
  });
});

describe("dalbo's own timings of a store folder's look (slice-003a2c)", () => {
  it("gives the judging no line of its own (cl-rv1's Q5), and passes the folder's ports through", async () => {
    // Arrange
    const timing = timingOn(stepping());
    const facts: FactsApart = timing.facts(fakeContext({}).ctx.facts);

    // Act, Assert
    const look = await facts.look(FOLDER);
    expect(look.evolu).toBe("there");
    expect(facts.known).toHaveLength(5);

    // Assert
    expect(timing.timings.report()).toBe("dalbo: timings, in ms, 2.0 in all:");
  });
});

describe("dalbo's own timings of Evolu as parity opens it (slice-033, C18)", () => {
  it("times its open and its list, under Evolu's own name", async () => {
    // Arrange
    const timing = timingOn(stepping());
    const facts: FactsApart = timing.facts(fakeContext({}).ctx.facts);

    // Act
    const evolu = await facts.openEvolu(JUDGED, {
      author: agentSchema.parse("agent-a"),
      relay: relayAddressSchema.parse(wsAt("localhost:9/")),
    });
    await evolu.list("sliceAdded");

    // Assert
    expect(timing.timings.report()).toMatch(
      /\n {2}evolu open {2}2\.0\n {2}evolu list sliceAdded {2}2\.0$/u,
    );
  });
});

describe("dalbo's own timings of SQLite as the pair opens it (slice-003a1, B1)", () => {
  it("times its open, and its held write beside its write", async () => {
    // Arrange
    const timing = timingOn(stepping());
    const facts: FactsApart = timing.facts(fakeContext({}).ctx.facts);

    // Act
    const sqlite = await facts.openSqlite(JUDGED, agentSchema.parse("agent-a"));
    await sqlite.writeHeld([sliceAddedFact({})], () => Promise.resolve());
    await sqlite.write([sliceAddedFact({ sliceId: "slice-002" })]);

    // Assert
    expect(timing.timings.report()).toBe(
      [
        "dalbo: timings, in ms, 14.0 in all:",
        "  sqlite open  2.0",
        "  sqlite writeHeld  2.0",
        "  sqlite write  2.0",
      ].join("\n"),
    );
  });

  it("times its held keep beside its keep (slice-003a2a, Design 2), and its rewrite (slice-012c, R8)", async () => {
    // Arrange
    const timing = timingOn(stepping());
    const facts: FactsApart = timing.facts(fakeContext({}).ctx.facts);
    const author = agentSchema.parse("agent-a");
    const sqlite = await facts.openSqlite(JUDGED, author);
    const row = (slice: z.input<typeof sliceIdSchema>) => {
      const fact = sliceAddedFact({ sliceId: slice });
      return { id: idOf(fact, author), author, fact };
    };

    // Act
    await sqlite.keepHeld([row("slice-001")], () => Promise.resolve());
    await sqlite.keep([row("slice-002")]);
    await sqlite.rewrite([], [row("slice-003")]);

    // Assert
    expect(timing.timings.report()).toMatch(
      /\n {2}sqlite keepHeld {2}2\.0\n {2}sqlite keep {2}2\.0\n {2}sqlite rewrite {2}2\.0$/u,
    );
  });
});

describe("dalbo's own timings of a command's two readings (slice-033c)", () => {
  it("times SQLite's kinds read together, and what's been added since", async () => {
    // Arrange
    const timing = timingOn(stepping());
    const facts: FactsApart = timing.facts(fakeContext({}).ctx.facts);
    const sqlite = await facts.openSqlite(JUDGED, agentSchema.parse("agent-a"));

    // Act
    const read = await sqlite.readTogether(["sliceAdded"]);
    const since = await sqlite.exclusive(() => sqlite.addedSince("sliceAdded", new Set()));

    // Assert
    expect([read.list("sliceAdded"), since.rows]).toStrictEqual([[], []]);
    expect(timing.timings.report()).toMatch(
      /\n {2}sqlite readTogether {2}2\.0\n {2}sqlite addedSince sliceAdded {2}2\.0$/u,
    );
  });

  it("passes on the wait for a write under way, with no line of its own", async () => {
    // Arrange
    const timing = timingOn(stepping());
    const facts: FactsApart = timing.facts(fakeContext({}).ctx.facts);
    const sqlite = await facts.openSqlite(JUDGED, agentSchema.parse("agent-a"));

    // Act
    const waited = sqlite.writeUnderWayEnds();

    // Assert
    await expect(waited).resolves.toBeUndefined();
    expect(timing.timings.report()).not.toMatch(/writeUnderWay/u);
  });
});

describe("dalbo's own timings of the store that keeps pages, opened for them alone (slice-062e)", () => {
  it("times its open", async () => {
    // Arrange
    const timing = timingOn(stepping());
    const facts: FactsApart = timing.facts(fakeContext({}).ctx.facts);
    const judged = judgedStoreOf(FOLDER, { is: "current" }, configOf("trio", THIS_REPO, newest));
    const author = agentSchema.parse("agent-a");

    // Act
    const pages = await facts.openPages(judged, { author, held: null, stillCurrent: JUST_BUILT });

    // Assert
    expect(pages).not.toBeNull();
    expect(timing.timings.report()).toMatch(/\n {2}jsonl-fs open {2}2\.0$/u);
  });
});

describe("dalbo's own timings of the JSON store as the trio opens it (slice-003a3)", () => {
  it("times its open, its writes under the hold, not the lock's, and its every page", async () => {
    // Arrange
    const timing = timingOn(stepping());
    const facts: FactsApart = timing.facts(fakeContext({}).ctx.facts);
    const author = agentSchema.parse("agent-a");
    const judged = judgedStoreOf(FOLDER, { is: "current" }, configOf("trio", THIS_REPO, newest));
    const json = await facts.openJson(judged, { author, held: null, stillCurrent: JUST_BUILT });
    const kept = sliceAddedFact({ sliceId: "slice-002" });

    // Act
    await json.locking(async (hold) => {
      await json.writeHeld([sliceAddedFact({})], hold);
      await json.keepHeld([{ id: idOf(kept, author), author, fact: kept }], hold);
    });
    await json.everyPage(true);
    await json.staging(() => Promise.resolve());

    // Assert
    expect(timing.timings.report()).toBe(
      [
        "dalbo: timings, in ms, 22.0 in all:",
        "  jsonl-fs open  2.0",
        "  jsonl-fs writeHeld  2.0",
        "  jsonl-fs keepHeld  2.0",
        "  jsonl-fs everyPage  2.0",
        "  jsonl-fs staging  2.0",
      ].join("\n"),
    );
  });
});
