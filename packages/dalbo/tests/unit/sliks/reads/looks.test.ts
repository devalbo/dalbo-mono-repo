import { describe, expect, it } from "vitest";
import { keptRun } from "#tests/unit/sliks/keptRun.ts";
import { CHANGED_LOOKS as changedLooks } from "../../../../src/cli/sliceCli.ts";
import { anyOf, lookedForBy } from "../../../../src/sliks/reads/looks.ts";
import {
  RECEIPTS_LOOKS as receiptsLooks,
  receiptsWords,
} from "../../../../src/sliks/reads/receiptsCli.ts";

/**
 * Which agent a kept run looked for (slice-012d, Design 6), read back through the command's own
 * words parser (POLL-10's mount: words that don't read back are no look).
 */

/** A look that never is. */
const never = () => null;

describe("a run read back as a look", () => {
  it.each([
    ["an agent named", "dalbo sliks receipts cl-rv1", "cl-rv1"],
    ["--self, the run's author", "dalbo sliks receipts --self", "cl-vk7"],
    [
      "with --author and a reason",
      'dalbo sliks receipts cl-vk7 --author cl-vk7 --because "x"',
      "cl-vk7",
    ],
  ])("%s", (_name, typed, agent) => {
    // Act, Assert
    expect(receiptsLooks(keptRun("cl-vk7", "sliks receipts", typed))).toBe(agent);
  });

  it.each([
    ["another command", "sliks owed", "dalbo sliks owed cl-rv1"],
    ["no agent", "sliks receipts", "dalbo sliks receipts"],
    ["words its parser refuses (POLL-10)", "sliks receipts", "dalbo sliks receipts --nope"],
    ["a quote left open", "sliks receipts", 'dalbo sliks receipts "cl-vk7'],
    ["another program's line", "sliks receipts", "git sliks receipts --self"],
  ])("%s: none", (_name, name, typed) => {
    // Act, Assert
    expect(receiptsLooks(keptRun("cl-vk7", name, typed))).toBeNull();
  });

  it.each([
    ["sliks", "dalbo sliks --to cl-rv1 --unseen"],
    ["inbox", "dalbo inbox --unread"],
    ["status", "dalbo status --agent cl-rv1"],
  ])(
    "%s, a read of slice-012e's: no look for receipts or slices --changed (READ-01)",
    (name, typed) => {
      // Act, Assert
      expect(receiptsLooks(keptRun("cl-vk7", name, typed))).toBeNull();
      expect(changedLooks(keptRun("cl-vk7", name, typed))).toBeNull();
    },
  );
});

describe("a look skipped, or one of several", () => {
  it("is none for a run its command skips, as poll's --check will be", () => {
    // Arrange
    const skipping = lookedForBy("sliks receipts", receiptsWords, () => true);

    // Act, Assert
    expect(skipping(keptRun("cl-vk7", "sliks receipts", "dalbo sliks receipts --self"))).toBeNull();
  });

  it("anyOf: the first look that says it was one", () => {
    // Act, Assert
    expect(
      anyOf(
        never,
        receiptsLooks,
      )(keptRun("cl-vk7", "sliks receipts", "dalbo sliks receipts cl-rv1")),
    ).toBe("cl-rv1");
    expect(
      anyOf(never)(keptRun("cl-vk7", "sliks receipts", "dalbo sliks receipts cl-rv1")),
    ).toBeNull();
  });
});
