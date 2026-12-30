import { undoFailed } from "dalbo-store-json/shared-test";
import { JSONL_FS } from "dalbo-facts";
import { describe, expect, it } from "vitest";
import { copyFacts } from "#src/commands/copying/factsCopy.ts";
import { IN_REPO, WRITE } from "#tests/helpers/sliceCommands.ts";
import type { Fake } from "#tests/helpers/fakeContext.ts";
import { factsWith } from "#tests/helpers/fakeFolder/factsWith.ts";
import { copyTold, eachLacking, ME, wroteAs } from "./lacking.ts";

/** `facts copy` where the JSON store fails, and can't undo what it had begun (slice-033d2, Design 2; cl-vk7/818#19). */

const undoFailing = () => Promise.reject(undoFailed(new Error("disk full")));

/** Three that each lack something, the JSON store failing as it's given what it lacks. */
const jsonFailing = async (): Promise<Fake> => {
  const fake = await eachLacking({});
  const { facts } = fake.ctx;
  const open: typeof facts.open = async (judged, choice) => {
    const opened = await facts.open(judged, choice);
    return choice.kind === JSONL_FS ? { ...opened, keep: undoFailing } : opened;
  };
  return { ...fake, ctx: { ...fake.ctx, facts: factsWith(facts, { open }) } };
};

describe("facts copy, the JSON store failing and its undo too", () => {
  it("says it may have them, in its words", async () => {
    // Arrange
    const failing = await jsonFailing();

    // Act
    const { words } = await copyTold(failing);

    // Assert
    expect(words).toContain("kept in sqlite and evolu, and jsonl-fs may have it");
  });

  it("gives that back too, and not that the store hasn't them", async () => {
    // Arrange
    const { ctx } = await jsonFailing();

    // Act
    const stopped = await copyFacts(ctx, IN_REPO, { ...WRITE, author: ME });

    // Assert
    expect(stopped).toMatchObject({
      success: false,
      error: { fault: { stores: [JSONL_FS], writing: wroteAs("kept", "kept", "perhaps") } },
    });
  });
});
