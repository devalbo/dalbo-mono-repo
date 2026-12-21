import { describe, expect, it } from "vitest";
import { KINDS } from "../../../../src/facts/kinds/all.ts";
import { agentSchema } from "../../../../src/facts/sliceSchema.ts";
import { CHANGED_LOOKS } from "../../../../src/cli/sliceCli.ts";
import { anyOf, lookedForBy } from "../../../../src/sliks/reads/looks.ts";
import { RECEIPTS_LOOKS, receiptsWords } from "../../../../src/sliks/reads/receiptsCli.ts";
import type { Ran } from "../../../../src/sliks/queries/since.ts";
import { rawRowOf } from "../../../helpers/kindRows.ts";

/**
 * Which agent a kept run looked for (slice-012d, Design 6), read back through the command's own
 * words parser (POLL-10's mount: words that don't read back are no look).
 */

const ran = (name: string, typed: string, by = "cl-vk7"): Ran => ({
  author: agentSchema.parse(by),
  ran: KINDS.commandRan.parse(
    rawRowOf("commandRan", {
      commandName: name,
      commandTyped: typed,
      commandOutcome: "done",
      startedAt: "2026-12-21T00:00:00.000Z",
    }),
  ),
});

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
    expect(RECEIPTS_LOOKS(ran("sliks receipts", typed))).toBe(agent);
  });

  it.each([
    ["another command", "sliks owed", "dalbo sliks owed cl-rv1"],
    ["no agent", "sliks receipts", "dalbo sliks receipts"],
    ["words its parser refuses (POLL-10)", "sliks receipts", "dalbo sliks receipts --nope"],
    ["a quote left open", "sliks receipts", 'dalbo sliks receipts "cl-vk7'],
    ["another program's line", "sliks receipts", "git sliks receipts --self"],
  ])("%s: none", (_name, name, typed) => {
    expect(RECEIPTS_LOOKS(ran(name, typed))).toBeNull();
  });

  it.each([
    ["sliks", "dalbo sliks --to cl-rv1 --unseen"],
    ["inbox", "dalbo inbox --unread"],
    ["status", "dalbo status --agent cl-rv1"],
  ])(
    "%s, a read of slice-012e's: no look for receipts or slices --changed (READ-01)",
    (name, typed) => {
      expect(RECEIPTS_LOOKS(ran(name, typed))).toBeNull();
      expect(CHANGED_LOOKS(ran(name, typed))).toBeNull();
    },
  );

  it("is none for a run its command skips, as poll's --check will be", () => {
    const skipping = lookedForBy("sliks receipts", receiptsWords, () => true);
    expect(skipping(ran("sliks receipts", "dalbo sliks receipts --self"))).toBeNull();
  });

  it("anyOf: the first look that says it was one", () => {
    expect(anyOf(never, RECEIPTS_LOOKS)(ran("sliks receipts", "dalbo sliks receipts cl-rv1"))).toBe(
      "cl-rv1",
    );
    expect(anyOf(never)(ran("sliks receipts", "dalbo sliks receipts cl-rv1"))).toBeNull();
  });
});
