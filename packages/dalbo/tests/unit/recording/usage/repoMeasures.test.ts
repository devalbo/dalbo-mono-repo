import { describe, expect, it } from "vitest";
import type { Context } from "../../../../src/adapters/ports.ts";
import { measureNameSchema } from "../../../../src/facts/kinds/brands.ts";
import { DEFAULT_LISTS, isKnown, type RepoLists } from "../../../../src/facts/kinds/lists.ts";
import { FACTS } from "../../../../src/facts/schema.ts";
import { checkFacts } from "../../../../src/facts/store.ts";
import {
  type ContextLockTimes,
  LOCK_MEASURES,
  type LockMeasure,
  lockMeasureSchema,
} from "../../../../src/recording/usage/lockTimings.contract.ts";
import { cli } from "../../../helpers/cli.ts";
import type { Fake } from "../../../helpers/fakeContext.ts";
import { workspace } from "../../../helpers/sliceCommands.ts";

/**
 * dalbo's own six measures pass whatever the repo's list says (slice-033a's contract, case 22): refused, one would refuse
 * its author's next write with it, and each one after.
 */

const NAMES = Object.values(LOCK_MEASURES).flatMap((names) => Object.values(names));

/** A repo that wrote its own list, and none of dalbo's in it. */
const ITS_OWN: RepoLists = { ...DEFAULT_LISTS, measures: [measureNameSchema.parse("build-time")] };

const WAITED: readonly LockMeasure[] = [
  lockMeasureSchema.parse({
    measureName: LOCK_MEASURES.folder.waited,
    measuredValue: 12,
    measureUnit: "ms",
  }),
];

/** `fake`, each write held to the repo's own lists, and its first run one that waited. */
const inItsRepo = (fake: Fake): Fake => {
  const left = [WAITED];
  const ctx: Context & ContextLockTimes = {
    ...fake.ctx,
    lockTimes: { take: () => left.shift() ?? [] },
    facts: {
      ...fake.ctx.facts,
      open: async (judged, choice) => {
        const opened = await fake.ctx.facts.open(judged, choice);
        return {
          ...opened,
          write: (written) =>
            Promise.resolve().then(() => {
              checkFacts(FACTS, written, ITS_OWN);
              return opened.write(written);
            }),
        };
      },
    },
  };
  return { ...fake, ctx };
};

describe("a repo with its own list of measures (slice-033a, case 22)", () => {
  it.each(NAMES)("%s passes, on its list or not", (name) => {
    expect(isKnown(name, ITS_OWN.measures, "measures")).toBe(true);
    expect(isKnown(name, [], "measures")).toBe(true);
  });

  it.each([
    "folder-lock-other",
    "json-lock-waited",
    "a-folder-lock-waited",
    "folder-lock-waited-2",
  ])("%s, near one of dalbo's, doesn't", (name) => {
    expect(isKnown(name, ITS_OWN.measures, "measures")).toBe(false);
  });

  it("takes a run that waited, and its author's next write", async () => {
    const fake = inItsRepo(workspace());
    expect(await cli(fake, "slice", "add", "--name", "one")).toMatchObject({ code: 0 });
    expect(await cli(fake, "slice", "add", "--name", "two")).toMatchObject({ code: 0 });
    for (const store of ["sqlite", "evolu"] as const) {
      const facts = [...fake.rows[store].values()].map(({ fact }) => fact);
      expect(facts.filter(({ type }) => type === "sliceAdded")).toHaveLength(2);
      expect(facts.filter(({ type }) => type === "commandRan")).toHaveLength(2);
      expect(facts.filter(({ type }) => type === "measured")).toMatchObject([
        { measureName: LOCK_MEASURES.folder.waited, measuredValue: 12, measuredBy: "dalbo" },
      ]);
    }
  });
});
