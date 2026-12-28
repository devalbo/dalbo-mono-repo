import { expect, test } from "vitest";
import { DEFAULT_LISTS, ValueUnknown } from "#src/repoLists/repoLists.ts";
import { LabelRefused } from "#src/labelRules.ts";
import { idOf } from "#shared-test/rows/idOf.ts";
import { factOf } from "#shared-test/rows/kindFacts.ts";
import { AGENT, type FreshKinds, LISTS, refusalsOf, wrote } from "./opened.ts";

/** A row's words, held to the repo's lists as it's written, and a label's to its rules. */

/** Rows each with a word on none of the repo's lists. */
const UNLISTED = [
  factOf("runStageReached", { stageName: "lin-1" }),
  factOf("rowLabelled", { label: "frob" }),
  factOf("sliceStateSet", { sliceState: "done" }),
  factOf("measured", { measureName: "build-time" }),
];

export const listing = (fresh: FreshKinds): void => {
  test("takes a word on the repo's list, and a stage of a line on any list; refuses one on none (V3)", async () => {
    // Arrange
    const open = await fresh();
    await using store = await open(AGENT, LISTS);
    const listed = ["build", "line-7"].map((stageName) => factOf("runStageReached", { stageName }));

    // Act
    const taken = await store.write(listed);
    const refusals = await refusalsOf(
      store,
      UNLISTED.map((bad) => [factOf("agentAdded"), bad]),
    );
    const beside = await store.list("agentAdded");

    // Assert
    expect(taken).toMatchObject({ written: 2 });
    expect(refusals).toHaveLength(UNLISTED.length);
    for (const refusal of refusals) expect(refusal).toBeInstanceOf(ValueUnknown);
    expect(beside).toStrictEqual([]);
  });

  test("reads a row whose word has since gone from its list, as it was written (V3)", async () => {
    // Arrange
    const open = await fresh();
    await wrote(open, [factOf("runStageReached", { stageName: "build" })]);

    // Act
    await using store = await open(AGENT, DEFAULT_LISTS);
    const listed = await store.list("runStageReached");

    // Assert
    expect(listed.map((row) => row.stageName)).toStrictEqual(["build"]);
  });
};

/** A label on a message: one without the because its rules need, and labels its rules take. */
const UNREASONED = factOf("rowLabelled", { aboutKind: "slikWritten", label: "declined" });
const TAKEN = [
  factOf("rowLabelled", { aboutKind: "slikWritten", label: "questioned" }),
  factOf("rowLabelled", {
    aboutKind: "slikWritten",
    label: "declined",
    labelledBecause: "not mine",
  }),
];

/** Labels their rules don't take, and why (slice-012c, Design 7, B). */
const REFUSED = [
  {
    bad: factOf("rowLabelled", { aboutKind: "sliceAdded", label: "accepted" }),
    code: "LABEL_NOT_HERE",
  },
  { bad: UNREASONED, code: "REASON_NEEDED" },
  {
    bad: factOf("rowLabelled", {
      aboutKind: "slikWritten",
      label: "accepted",
      labelledBecause: "yes",
    }),
    code: "REASON_NOT_TAKEN",
  },
];

export const holdingLabels = (fresh: FreshKinds): void => {
  test("takes a label its rules take; refuses, as it is, one on a row or with a because they don't", async () => {
    // Arrange
    const open = await fresh();
    await using store = await open(AGENT, LISTS);

    // Act
    const taken = await store.write(TAKEN);
    const refusals = await refusalsOf(
      store,
      REFUSED.map(({ bad }) => [factOf("agentAdded"), bad]),
    );
    const beside = await store.list("agentAdded");

    // Assert
    expect(taken).toMatchObject({ written: 2 });
    for (const refusal of refusals) expect(refusal).toBeInstanceOf(LabelRefused);
    expect(refusals).toMatchObject(REFUSED.map(({ code }) => ({ code })));
    expect(beside).toStrictEqual([]);
  });

  // slice-012c, M5 (cl-albo1 msg 530): a row kept with its id, as an import or a copy keeps it, is
  // held to `on` and `because` as a write is (msg 466, B).
  test("refuses, as it is, a row kept without the because its rules need, keeping none", async () => {
    // Arrange
    const open = await fresh();
    await using store = await open(AGENT, LISTS);

    // Act
    const keep = store.keep([{ id: idOf(UNREASONED, AGENT), author: AGENT, fact: UNREASONED }]);

    // Assert
    await expect(keep).rejects.toBeInstanceOf(LabelRefused);
    await expect(keep).rejects.toMatchObject({ code: "REASON_NEEDED" });
    const listed = await store.list("rowLabelled");
    expect(listed).toStrictEqual([]);
  });
};
