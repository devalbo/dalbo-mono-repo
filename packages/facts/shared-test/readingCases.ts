import { describe, expect, it } from "vitest";
import { type DalboFacts, type FactId, type FactOf, FACTS } from "#src/schema.ts";
import type { Readings } from "#src/stores/readings.ts";
import type { DisposableStore } from "#src/stores/store.ts";

/** What each store by itself gives a command's two calls (slice-033c): its kinds together, and what's been added since. */

type Opened = () => Promise<DisposableStore<DalboFacts> & Readings<DalboFacts>>;

/** Two kinds of few fields: a repo's name, and an agent. */
const named = (
  repoName: "one" | "two",
  atTime = "2026-12-05T23:10:39.894Z",
): FactOf<DalboFacts> => ({
  type: "repoNamed",
  ...FACTS.repoNamed.parse({ repoId: "0123456789ab", atTime, repoName }),
});
const [ONE, TWO] = [named("one"), named("two", "2026-01-01T00:00:00.000Z")];
const AGENT: FactOf<DalboFacts> = {
  type: "agentAdded",
  ...FACTS.agentAdded.parse({
    repoId: "0123456789ab",
    atTime: "2026-12-05T23:10:39.894Z",
    agentName: "agent-a",
    agentKind: "clanker",
  }),
};

/** A store holding a name and an agent. */
const holding = async (opened: Opened) => {
  const store = await opened();
  await store.write([ONE, AGENT]);
  return store;
};

/** The ids of a kind it has now, as a command read them. */
const idsIn = async (
  store: Awaited<ReturnType<Opened>>,
  kind: "repoNamed" | "agentAdded",
): Promise<ReadonlySet<FactId>> => new Set((await store.list(kind)).map(({ id }) => id));

const readTogetherCases = (opened: Opened): void => {
  it("reads every kind named, the rows a list gives", async () => {
    // Arrange
    await using store = await holding(opened);

    // Act
    const read = await store.readTogether(["repoNamed", "agentAdded", "sliceOwnerSet"]);

    // Assert
    expect(read.list("repoNamed")).toEqual(await store.list("repoNamed"));
    expect(read.list("agentAdded")).toEqual(await store.list("agentAdded"));
    expect(read.list("sliceOwnerSet")).toEqual([]);
  });

  it("reads within a hold of its own too", async () => {
    // Arrange
    await using store = await holding(opened);

    // Act
    const read = await store.exclusive(async () => {
      await store.write([TWO]);
      return store.readTogether(["repoNamed"]);
    });

    // Assert
    expect(read.list("repoNamed")).toHaveLength(2);
  });
};

const addedSinceCases = (opened: Opened): void => {
  it("gives the rows added since, by id: one with an old date is among them", async () => {
    // Arrange
    await using store = await holding(opened);
    const known = await idsIn(store, "repoNamed");

    // Act
    const added = await store.exclusive(async () => {
      await store.write([TWO]);
      return store.addedSince("repoNamed", known);
    });

    // Assert
    expect(added.is).toBe("added");
    expect(added.rows.map(({ repoName }) => repoName)).toEqual(["two"]);
  });

  it("gives none where there are none", async () => {
    // Arrange
    await using store = await holding(opened);
    const known = await idsIn(store, "repoNamed");

    // Act
    const added = await store.exclusive(() => store.addedSince("repoNamed", known));

    // Assert
    expect(added).toEqual({ is: "added", rows: [] });
  });

  it("gives every row there is, and says so, where one that was read is gone", async () => {
    // Arrange
    await using store = await holding(opened);
    const gone = await idsIn(store, "agentAdded");
    const known = new Set([...gone, ...(await idsIn(store, "repoNamed"))]);

    // Act
    const whole = await store.exclusive(() => store.addedSince("repoNamed", known));
    const none = await store.exclusive(() => store.addedSince("sliceOwnerSet", gone));

    // Assert
    expect(whole).toEqual({ is: "whole", rows: await store.list("repoNamed") });
    expect(whole.rows).toHaveLength(1);
    expect(none).toEqual({ is: "whole", rows: [] });
  });
};

export const readingCases = (opened: Opened): void => {
  describe("its kinds read together", () => {
    readTogetherCases(opened);
  });
  describe("what's been added since", () => {
    addedSinceCases(opened);
  });
};
