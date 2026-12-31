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

describe("a hold of the pages' lock (slice-033d3)", () => {
  it("says which part it's in, not ended, and what that's done in", async () => {
    // Arrange
    const timing = timingOn(stepping());
    const { naming, trouble } = watchedBy(timing, UNNAMED, { inTest: false, limitMs: null });
    const inner = fakeContext({}).ctx.facts;
    const steps = () => trouble.trouble?.going().steps;
    const told: ReturnType<typeof steps>[] = [];
    const facts = timing.facts({
      ...inner,
      openJson: async (judged, as) => {
        const store = await inner.openJson(judged, as);
        return {
          ...store,
          write: (rows) =>
            timing.part("pages made", () => {
              told.push(steps());
              return store.write(rows);
            }),
        };
      },
    });
    await naming.notesIn(FOLDER).had("pages", naming.me());
    const store = await facts.openJson(JUDGED, AS);

    // Act
    await store.write([sliceAddedFact({})]);

    // Assert
    expect(told).toMatchObject([
      [
        { step: "jsonl-fs write", inside: null, ended: false },
        { step: "pages made", inside: "jsonl-fs write", kind: "store", ended: false },
      ],
    ]);
  });
});
