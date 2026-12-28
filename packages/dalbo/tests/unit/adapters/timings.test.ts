import { JUST_BUILT } from "../../../src/commands/store/judged.ts";
import {
  agentSchema,
  exitCodeSchema,
  relayAddressSchema,
  type sliceIdSchema,
  storeFolderSchema,
} from "dalbo-facts";
import { describe, expect, it, type Mock, vi } from "vitest";
import type { z } from "zod";
import {
  type Facts,
  type Processes,
  toolArgSchema,
  toolOutputSchema,
  toolSchema,
} from "../../../src/adapters/ports.ts";
import { compileCacheState } from "../../../src/adapters/node/compileCache.ts";
import {
  type Clock,
  NO_TIMINGS,
  timingOn,
  withCompileCache,
} from "../../../src/adapters/timings.ts";
import { judgedStoreOf } from "../../../src/facts/layout/version.ts";
import { fakeContext, path } from "../../helpers/fakeContext.ts";
import { idOf, sliceAddedFact, wsAt } from "dalbo-facts/shared-test";
import { noProcesses } from "../../helpers/git/scriptedGit.ts";
import { configOf } from "../../helpers/storeConfigs.ts";

/**
 * dalbo's own timings (slice-002a1's plan, Design 1), on a clock that steps 2 ms a reading, over the
 * fake's stores and processes that answer at once.
 */

const stepping = (): Clock => {
  const clock: Mock<Clock> = vi.fn<Clock>(() => clock.mock.calls.length * 2);
  return clock;
};

const FOLDER = storeFolderSchema.parse("/store");
const JUDGED = judgedStoreOf(FOLDER, { is: "current" }, configOf("parity"));
/** Node's own word for a cache that's off. */
const NO_FOLDER: Parameters<typeof compileCacheState>[0] = undefined;
const GIT = toolSchema.parse("git");
const args = (...raw: readonly z.input<typeof toolArgSchema>[]) =>
  raw.map((arg) => toolArgSchema.parse(arg));
const answering: Processes = {
  ...noProcesses(),
  run: () =>
    Promise.resolve({
      code: exitCodeSchema.parse(0),
      stdout: toolOutputSchema.parse(""),
      stderr: toolOutputSchema.parse(""),
    }),
};

describe("dalbo's own timings", () => {
  it("say nothing when they aren't asked for", () => {
    expect(NO_TIMINGS.report()).toBeNull();
  });

  it("say last whether Node's compile cache was on, and nothing when they aren't asked for", () => {
    const { timings } = timingOn(stepping());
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
    const timing = timingOn(stepping());
    const facts: Facts = timing.facts(fakeContext().ctx.facts);
    const store = await facts.open(JUDGED, {
      kind: "sqlite",
      author: agentSchema.parse("agent-a"),
      relay: relayAddressSchema.parse(wsAt("localhost:9/")),
      held: null,
      stillCurrent: JUST_BUILT,
    });
    await store.write([sliceAddedFact()]);
    await store.write([sliceAddedFact()]);
    expect(await store.list("sliceAdded")).toHaveLength(1);
    expect(await store.exclusive(() => Promise.resolve("held"))).toBe("held");
    await store[Symbol.asyncDispose]();
    const started = vi.fn<Parameters<Facts["serveRelay"]>[2]>();
    await facts.serveRelay(FOLDER, 4398, started);
    expect(started.mock.calls).toEqual([[wsAt("localhost:4398/")]]);
    expect(await facts.authorsIn(JUDGED)).toEqual([]);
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
    const timing = timingOn(stepping());
    const facts: Facts = timing.facts(fakeContext().ctx.facts);
    expect((await facts.look(FOLDER)).evolu).toBe("there");
    expect(facts.known).toHaveLength(5);
    expect(timing.timings.report()).toBe("dalbo: timings, in ms, 2.0 in all:");
  });
});

describe("dalbo's own timings of Evolu as parity opens it (slice-033, C18)", () => {
  it("times its open and its list, under Evolu's own name", async () => {
    const timing = timingOn(stepping());
    const facts: Facts = timing.facts(fakeContext().ctx.facts);
    const evolu = await facts.openEvolu(JUDGED, {
      author: agentSchema.parse("agent-a"),
      relay: relayAddressSchema.parse(wsAt("localhost:9/")),
    });
    await evolu.list("sliceAdded");
    expect(timing.timings.report()).toMatch(
      /\n {2}evolu open {2}2\.0\n {2}evolu list sliceAdded {2}2\.0$/u,
    );
  });
});

describe("dalbo's own timings of SQLite as the pair opens it (slice-003a1, B1)", () => {
  it("times its open, and its held write beside its write", async () => {
    const timing = timingOn(stepping());
    const facts: Facts = timing.facts(fakeContext().ctx.facts);
    const sqlite = await facts.openSqlite(JUDGED, agentSchema.parse("agent-a"));
    await sqlite.writeHeld([sliceAddedFact()], () => Promise.resolve());
    await sqlite.write([sliceAddedFact({ sliceId: "slice-002" })]);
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
    const timing = timingOn(stepping());
    const facts: Facts = timing.facts(fakeContext().ctx.facts);
    const author = agentSchema.parse("agent-a");
    const sqlite = await facts.openSqlite(JUDGED, author);
    const row = (slice: z.input<typeof sliceIdSchema>) => {
      const fact = sliceAddedFact({ sliceId: slice });
      return { id: idOf(fact, author), author, fact };
    };
    await sqlite.keepHeld([row("slice-001")], () => Promise.resolve());
    await sqlite.keep([row("slice-002")]);
    await sqlite.rewrite([], [row("slice-003")]);
    expect(timing.timings.report()).toMatch(
      /\n {2}sqlite keepHeld {2}2\.0\n {2}sqlite keep {2}2\.0\n {2}sqlite rewrite {2}2\.0$/u,
    );
  });
});

describe("dalbo's own timings of a command's two readings (slice-033c)", () => {
  it("times SQLite's kinds read together, and what's been added since", async () => {
    // Arrange
    const timing = timingOn(stepping());
    const facts: Facts = timing.facts(fakeContext().ctx.facts);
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
    const facts: Facts = timing.facts(fakeContext().ctx.facts);
    const sqlite = await facts.openSqlite(JUDGED, agentSchema.parse("agent-a"));

    // Act
    const waited = sqlite.writeUnderWayEnds();

    // Assert
    await expect(waited).resolves.toBeUndefined();
    expect(timing.timings.report()).not.toMatch(/writeUnderWay/u);
  });
});

describe("dalbo's own timings of the JSON store as the trio opens it (slice-003a3)", () => {
  it("times its open, its writes under the hold, not the lock's, and its every page", async () => {
    const timing = timingOn(stepping());
    const facts: Facts = timing.facts(fakeContext().ctx.facts);
    const author = agentSchema.parse("agent-a");
    const judged = judgedStoreOf(FOLDER, { is: "current" }, configOf("trio"));
    const json = await facts.openJson(judged, { author, held: null, stillCurrent: JUST_BUILT });
    const kept = sliceAddedFact({ sliceId: "slice-002" });
    await json.locking(async (hold) => {
      await json.writeHeld([sliceAddedFact()], hold);
      await json.keepHeld([{ id: idOf(kept, author), author, fact: kept }], hold);
    });
    await json.everyPage(true);
    await json.staging(() => Promise.resolve());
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

describe("dalbo's own timings of processes", () => {
  it("time each process by its tool and first argument, even when it fails", async () => {
    const timing = timingOn(stepping());
    const processes = timing.processes(answering);
    await processes.run(GIT, args("rev-parse", "--show-toplevel"), path("/r"));
    await processes.run(GIT, args(), path("/r"));
    const failing = timing.processes({
      ...noProcesses(),
      run: () => Promise.reject(new Error("no git")),
    });
    await expect(failing.run(GIT, args("status"), path("/r"))).rejects.toThrow("no git");
    expect(timing.timings.report()).toBe(
      [
        "dalbo: timings, in ms, 14.0 in all:",
        "  git rev-parse  2.0",
        "  git  2.0",
        "  git status  2.0",
      ].join("\n"),
    );
  });
});
