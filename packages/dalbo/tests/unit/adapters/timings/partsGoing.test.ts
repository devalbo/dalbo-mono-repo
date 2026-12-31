import { type ShownWords, shownWords } from "dalbo-brands";
import { agentSchema, JSONL_FS, storeFolderSchema } from "dalbo-facts";
import { sliceAddedFact, UNNAMED } from "dalbo-facts/shared-test";
import { describe, expect, it } from "vitest";
import { judgedStoreOf } from "#shared-test/index.ts";
import { timingOn } from "#src/adapters/timings/timings.ts";
import { watchedBy } from "#src/adapters/timings/watchedBy.ts";
import { fakeContext } from "#tests/helpers/fakeContext.ts";
import { configOf, newest, THIS_REPO } from "#tests/helpers/storeConfigs.ts";
import { stepping } from "./given.ts";

/** Which part of a hold is going, as a report made meanwhile has it (slice-033d3, Design 1). */

const FOLDER = storeFolderSchema.parse("/store");
const JUDGED = judgedStoreOf(FOLDER, { is: "current" }, configOf(JSONL_FS, THIS_REPO, newest));
const AS = {
  author: agentSchema.parse("agent-a"),
  held: null,
  stillCurrent: () => Promise.resolve(),
};

/** A JSON store whose every hold says what's going, from in a part of it. */
const holding = async () => {
  const timing = timingOn(stepping());
  const { naming, trouble } = watchedBy(timing, UNNAMED, { inTest: false, limitMs: null });
  const inner = fakeContext({}).ctx.facts;
  const steps = () => trouble.trouble?.going().steps;
  const told: ReturnType<typeof steps>[] = [];
  const inAPart = <R>(body: () => Promise<R>) =>
    timing.part("pages made", () => {
      told.push(steps());
      return body();
    });
  const facts = timing.facts({
    ...inner,
    openJson: async (judged, as) => {
      const store = await inner.openJson(judged, as);
      return {
        ...store,
        write: (rows) => inAPart(() => store.write(rows)),
        keep: (rows) => inAPart(() => store.keep(rows)),
        everyPage: (check) => inAPart(() => store.everyPage(check)),
        staging: (body) => inAPart(() => store.staging(body)),
      };
    },
  });
  await naming.notesIn(FOLDER).had("pages", naming.me());
  const store = await facts.openJson(JUDGED, AS);
  return { store, told };
};

/** What has the pages' lock, and the step it's told as. */
type Holds = readonly [
  ShownWords,
  (store: Awaited<ReturnType<typeof holding>>["store"]) => Promise<void>,
];

describe("a hold of the pages' lock (slice-033d3)", () => {
  it.each<Holds>([
    [
      shownWords("jsonl-fs write"),
      async (store) => {
        await store.write([sliceAddedFact({})]);
      },
    ],
    [
      shownWords("jsonl-fs keep"),
      async (store) => {
        await store.keep([]);
      },
    ],
    [
      shownWords("jsonl-fs everyPage"),
      async (store) => {
        await store.everyPage(true);
      },
    ],
    [shownWords("jsonl-fs staging"), (store) => store.staging(() => Promise.resolve())],
  ])("says which part it's in, not ended, and that it's in %s", async (step, does) => {
    // Arrange
    const { store, told } = await holding();

    // Act
    await does(store);

    // Assert
    expect(told).toMatchObject([
      [
        { step, inside: null, ended: false },
        { step: "pages made", inside: step, kind: "store", ended: false },
      ],
    ]);
  });
});
