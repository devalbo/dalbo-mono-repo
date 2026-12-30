import { counted, type Inferred } from "dalbo-brands";
import { z } from "zod";
import { memoryStore, type Row, sliceAddedFact, stateSetFact } from "dalbo-facts/shared-test";
import { describe, expect, it, type Mock, vi } from "vitest";
import { timestampSchema } from "#src/kinds/brands.ts";
import { type DalboFacts, factIdSchema, type FactId, FACTS } from "#src/schema.ts";
import { agentSchema } from "#src/sliceSchema.ts";
import type { Written } from "#src/stores/store.ts";
import { marksOf, type ReadThenWrite, shortHoldsOver } from "#src/stores/shortHolds.ts";

/** A command's two calls, over a store in memory: what runs with the lock, and what without (slice-033c, Design 5). */

const [ME, OTHER] = [agentSchema.parse("agent-a"), agentSchema.parse("agent-b")];
const AT = timestampSchema.parse("2026-12-27T17:00:00.000Z");
const [ONE, TWO] = [
  sliceAddedFact({ sliceId: "slice-001" }),
  sliceAddedFact({ sliceId: "slice-002" }),
];

type Files = "files";
type Step = "waited" | "lock" | "unlock" | "first" | "before" | "decide" | "time" | "write";
/** Told each thing as it runs. */
type Noted = Mock<(step: Step) => null>;
const stepsOf = (noted: Noted) => noted.mock.calls.flat();

const opened = () => {
  const rows = new Map<FactId, Row<DalboFacts>>();
  const inner = memoryStore({ facts: FACTS, rows }, ME, {});
  const noted: Noted = vi.fn<(step: Step) => null>(() => null);
  const store: typeof inner = {
    ...inner,
    write: (facts) => {
      noted("write");
      return inner.write(facts);
    },
    exclusive: (body) =>
      inner.exclusive(async () => {
        noted("lock");
        const done = await body();
        noted("unlock");
        return done;
      }),
    writeUnderWayEnds: async () => {
      await inner.writeUnderWayEnds();
      noted("waited");
    },
  };
  const calls = shortHoldsOver(store, () => {
    noted("time");
    return AT;
  });
  return { calls, noted, inner, other: memoryStore({ facts: FACTS, rows }, OTHER, {}) };
};

type Asked<R> = ReadThenWrite<DalboFacts, "sliceAdded", Files, Slices, R>;

/** A command that writes a slice's state, given how many slices each half of it saw. */
const slices = counted("slices a command saw", z.int().nonnegative());
type Slices = Inferred<typeof slices>;
type Counts = readonly [before: Slices, decide: Slices];
const command = (noted: Noted, meanwhile: () => Promise<Written | null>): Asked<Counts> => ({
  begins: "now",
  first: () => {
    noted("first");
    return Promise.resolve<Files>("files");
  },
  kinds: ["sliceAdded"],
  before: async (rows) => {
    noted("before");
    const found = slices.parse(rows.list("sliceAdded").length);
    await meanwhile();
    return { is: "hold", found };
  },
  decide: (rows, { at: atTime, found }) => {
    noted("decide");
    const answer: Counts = [found, slices.parse(rows.list("sliceAdded").length)];
    return Promise.resolve({ facts: [stateSetFact({ atTime })], answer });
  },
});

describe("a command that reads and then writes", () => {
  it("has the lock only to decide and write, its time taken once it has it", async () => {
    // Arrange
    const { calls, noted, inner } = opened();

    // Act
    const done = await calls.readThenWrite(command(noted, () => Promise.resolve(null)));
    const states = await inner.list("sliceStateSet");

    // Assert
    expect(stepsOf(noted)).toStrictEqual([
      "first",
      "before",
      "lock",
      "time",
      "decide",
      "write",
      "unlock",
    ]);
    expect(done.written).toMatchObject({ written: 1 });
    expect(states.map(({ atTime }) => atTime)).toStrictEqual([AT]);
  });

  it("decides by what another wrote since it read, too", async () => {
    // Arrange
    const { calls, noted, other } = opened();
    await other.write([ONE]);

    // Act
    const done = await calls.readThenWrite(command(noted, () => other.write([TWO])));

    // Assert
    expect(done.answer).toStrictEqual([1, 2]);
  });
});

describe("a command with nothing to write", () => {
  it("never takes the lock where it's done before", async () => {
    // Arrange
    const { calls, noted } = opened();
    const { begins, first, kinds } = command(noted, () => Promise.resolve(null));
    const asked: Asked<"shown" | "wrote"> = {
      begins,
      first,
      kinds,
      before: () => Promise.resolve({ is: "done", answer: "shown" }),
      decide: () => Promise.resolve({ facts: [stateSetFact({})], answer: "wrote" }),
    };

    // Act
    const done = await calls.readThenWrite(asked);

    // Assert
    expect(done).toStrictEqual({ answer: "shown", written: null });
    expect(stepsOf(noted)).toStrictEqual(["first"]);
  });

  it("writes nothing where deciding finds nothing to", async () => {
    // Arrange
    const { calls, noted } = opened();
    const asked: Asked<"nothing"> = {
      ...command(noted, () => Promise.resolve(null)),
      before: () => Promise.resolve({ is: "hold", found: slices.parse(0) }),
      decide: () => Promise.resolve({ facts: null, answer: "nothing" }),
    };

    // Act
    const done = await calls.readThenWrite(asked);

    // Assert
    expect(done).toStrictEqual({ answer: "nothing", written: null });
    expect(stepsOf(noted)).not.toContain("write");
  });
});

describe("a command that only reads", () => {
  it("reads with no lock", async () => {
    // Arrange
    const { calls, noted, other } = opened();
    await other.write([stateSetFact({})]);

    // Act
    const { rows, first } = await calls.readOnly({
      begins: "now",
      first: () => Promise.resolve<Files>("files"),
      kinds: ["sliceStateSet"],
    });

    // Assert
    expect(rows.list("sliceStateSet")).toHaveLength(1);
    expect(first).toBe("files");
    expect(stepsOf(noted)).toStrictEqual([]);
  });

  it("asked to, waits for a write under way first, and takes no lock to write", async () => {
    // Arrange
    const { calls, noted } = opened();

    // Act
    await calls.readOnly({
      begins: "after-the-write-under-way",
      first: () => {
        noted("first");
        return Promise.resolve(null);
      },
      kinds: ["sliceStateSet"],
    });

    // Assert
    expect(stepsOf(noted)).toStrictEqual(["waited", "first"]);
  });
});

describe("the messages marked", () => {
  it("are those shown, but one that's gone and one marked since", () => {
    // Arrange
    const ids = ["A", "B", "C", "D"].map((one) => factIdSchema.parse(`${one.repeat(21)}A`));
    const [shown, gone, seen, unshown] = ids;

    // Act
    const marks = marksOf(
      ids.filter((id) => id !== unshown),
      new Set(ids.filter((id) => id !== gone)),
      new Set(ids.filter((id) => id === seen)),
    );

    // Assert
    expect(marks).toStrictEqual([shown]);
  });
});
