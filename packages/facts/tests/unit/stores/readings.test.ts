import { describe, expect, it } from "vitest";
import {
  memoryStore,
  READING_CASES,
  type Row,
  sliceAddedFact,
  stateSetFact,
} from "dalbo-facts/shared-test";
import { type DalboFacts, type FactId, FACTS, type FactType } from "#src/schema.ts";
import { agentSchema } from "#src/sliceSchema.ts";
import type { Written } from "#src/stores/store.ts";
import {
  type LookedAt,
  READINGS_BEFORE_THE_LOCK,
  readTogetherOver,
  rowsReadBy,
} from "#src/stores/readings.ts";

/** Kinds read with no lock and still at one moment, for a store with no transaction to read in (slice-033c, Design 3). */

const ME = agentSchema.parse("agent-a");
const KINDS: readonly FactType<DalboFacts>[] = ["sliceAdded", "sliceStateSet"];

const freshlyOpened = () => Promise.resolve(memoryStore({ facts: FACTS, rows: new Map() }, ME, {}));
describe("a store in memory", () => {
  it.each(READING_CASES)("$says", async ({ tried }) => {
    // Arrange, Act
    const { found, wanted } = await tried(freshlyOpened);

    // Assert
    expect(found).toStrictEqual(wanted);
  });
});

type Doing = () => Promise<Written | null>;
const nothing: Doing = () => Promise.resolve(null);

interface Beside {
  readonly before?: readonly Doing[];
  readonly half?: readonly boolean[];
}

/** Rows read while others write: what's done before each look, by its place, and what's half written as it's asked. */
const reading = ({ before, half }: Beside) => {
  const rows = new Map<FactId, Row<DalboFacts>>();
  const store = memoryStore({ facts: FACTS, rows }, ME, {});
  const did: ("look" | "half" | "lock")[] = [];
  const done = (what: (typeof did)[number]) => did.filter((one) => one === what).length;
  const lookedAt: LookedAt<DalboFacts> = {
    look: async () => {
      await before?.[done("look")]?.();
      did.push("look");
      return store;
    },
    halfWritten: () => {
      did.push("half");
      return Promise.resolve(half?.[done("half") - 1] ?? false);
    },
    underTheLock: (body) => {
      did.push("lock");
      return body(store);
    },
  };
  return { rows, store, did, read: () => readTogetherOver(lookedAt)(KINDS) };
};

/** The slice, then its state, as two of one write's rows land one after the other. */
const [SLICE, STATE] = [sliceAddedFact({}), stateSetFact({})];

describe("kinds read together", () => {
  it("are settled by a second look that finds nothing new, and take no lock", async () => {
    // Arrange
    const { store, did, read } = reading({});
    await store.write([SLICE, STATE]);

    // Act
    const rows = await read();

    // Assert
    expect(rows.list("sliceAdded")).toHaveLength(1);
    expect(rows.list("sliceStateSet")).toHaveLength(1);
    expect(did).toStrictEqual(["look", "half", "look"]);
  });

  it("have a write that landed as they were read whole, once a third look finds no more", async () => {
    // Arrange
    const late: Doing = () => made.store.write([SLICE, STATE]);
    const made = reading({ before: [nothing, late] });

    // Act
    const rows = await made.read();

    // Assert
    expect([rows.list("sliceAdded").length, rows.list("sliceStateSet").length]).toStrictEqual([
      1, 1,
    ]);
    expect(made.did.filter((one) => one === "look")).toHaveLength(READINGS_BEFORE_THE_LOCK);
    expect(made.did).not.toContain("lock");
  });
});

describe("kinds that aren't settled by two looks", () => {
  it("are looked at again while a write is half there, though both found the same", async () => {
    // Arrange
    const { did, read } = reading({ half: [true] });

    // Act
    await read();

    // Assert
    expect(did).toStrictEqual(["look", "half", "look", "half", "look"]);
  });

  it("are settled under the lock where something lands at every look, and have it all", async () => {
    // Arrange
    const others = ["slice-002", "slice-003"].map((sliceId) => sliceAddedFact({ sliceId }));
    const landing = [SLICE, ...others].map(
      (fact): Doing =>
        () =>
          made.store.write([fact]),
    );
    const made = reading({ before: landing });

    // Act
    const rows = await made.read();

    // Assert
    expect(rows.list("sliceAdded")).toHaveLength(3);
    expect(made.did.at(-1)).toBe("lock");
    expect(made.did.filter((one) => one === "lock")).toHaveLength(1);
  });
});

describe("what's read together", () => {
  it("hasn't a row that was read and then undone", async () => {
    // Arrange
    const undone: Doing = () => {
      made.rows.clear();
      return made.store.write([STATE]);
    };
    const made = reading({ before: [() => made.store.write([SLICE]), undone] });

    // Act
    const rows = await made.read();

    // Assert
    expect(rows.list("sliceAdded")).toStrictEqual([]);
    expect(rows.list("sliceStateSet")).toHaveLength(1);
  });

  it("has none of a kind that wasn't named: asked for all the same, it's refused", async () => {
    // Arrange
    const { read } = reading({});
    const rows = await read();

    // Act
    const asked = () => rows.list("sliceOwnerSet");

    // Assert
    expect(asked).toThrow("sliceOwnerSet wasn't among the kinds read");
  });
});

describe("kinds listed all in one go", () => {
  it("are each what its list gave, and one that wasn't named is thrown", () => {
    // Arrange
    const asked: FactType<DalboFacts>[] = [];

    // Act
    const read = rowsReadBy<DalboFacts, FactType<DalboFacts>>(KINDS, (kind) => {
      asked.push(kind);
      return [];
    });

    // Assert
    expect(asked).toStrictEqual(KINDS);
    expect(read.list("sliceAdded")).toStrictEqual([]);
    expect(() => read.list("repoNamed")).toThrow("repoNamed wasn't among the kinds read");
  });
});
