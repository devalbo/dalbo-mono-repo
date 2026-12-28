import { expect, test } from "vitest";
import { agentSchema } from "#src/sliceSchema.ts";
import { idOf } from "#shared-test/rows/idOf.ts";
import { sliceAddedFact } from "#shared-test/rows/sliceFacts.ts";
import {
  AGENT_A,
  AGENT_B,
  type Fresh,
  listedBy,
  wroteBy,
} from "#shared-test/shared-store/cases.ts";
import { byId } from "./reading.ts";

/** Two authors on one store: each sees the other's facts, and whose each is. */

const AGENT_C = agentSchema.parse("agent-c");

export const sharingBetweenAuthors = (fresh: Fresh): void => {
  test("shows each author the others' facts, each with its own author", async () => {
    // Arrange
    const { open } = await fresh();
    await wroteBy(open, AGENT_A, [sliceAddedFact()]);
    await wroteBy(open, AGENT_B, [sliceAddedFact({ sliceId: "slice-002" })]);

    // Act
    const listed = await listedBy(open, AGENT_C, "sliceAdded");

    // Assert
    const whose = listed.map(({ sliceId, author }) => `${sliceId} by ${String(author)}`);
    expect(whose.toSorted()).toStrictEqual(["slice-001 by agent-a", "slice-002 by agent-b"]);
  });

  test("keeps the same words by two authors as two rows, each its author's (Design 3)", async () => {
    // Arrange
    const { open } = await fresh();
    await wroteBy(open, AGENT_A, [sliceAddedFact()]);

    // Act
    const second = await wroteBy(open, AGENT_B, [sliceAddedFact()]);
    const listed = await listedBy(open, AGENT_C, "sliceAdded");

    // Assert
    const heads = listed.map(({ id, author }) => ({ id, author }));
    expect(second).toMatchObject({ written: 1, skipped: 0 });
    expect(byId(heads)).toStrictEqual(
      byId([
        { id: idOf(sliceAddedFact(), AGENT_A), author: AGENT_A },
        { id: idOf(sliceAddedFact(), AGENT_B), author: AGENT_B },
      ]),
    );
  });
};
