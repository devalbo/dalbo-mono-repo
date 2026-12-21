import { describe, expect, it } from "vitest";
import { CHANGED_LOOKS } from "../../../../src/cli/sliceCli.ts";
import { KINDS } from "../../../../src/facts/kinds/all.ts";
import { agentSchema } from "../../../../src/facts/sliceSchema.ts";
import { POLL_LOOKS } from "../../../../src/poll/pollWords.ts";
import { RECEIPTS_LOOKS } from "../../../../src/sliks/reads/receiptsCli.ts";
import { rawRowOf } from "../../../helpers/kindRows.ts";

/**
 * A look kept with a value withheld (slice-012d, Design 6; slice-012a, A1): a `--relay` is kept as
 * `<withheld: a relay address>`, which no relay's brand reads back. The look still counts, read
 * without the option whose value was withheld, since no look turns on one; found by cl-vk7's
 * review of the verification, where every `slices` scenario runs with the tests' relay.
 */

const WITHHELD = '"<withheld: a relay address>"';

/** A kept run of `name`, typed as `typed`, by cl-vk7. */
const ran = (name: string, typed: string) => ({
  author: agentSchema.parse("cl-vk7"),
  ran: KINDS.commandRan.parse(
    rawRowOf("commandRan", {
      commandName: name,
      commandTyped: typed,
      commandOutcome: "done",
      startedAt: "2026-12-21T00:00:00.000Z",
    }),
  ),
});

describe("a look kept with its relay withheld", () => {
  it.each([
    ["poll", `dalbo poll cl-vk7 --relay ${WITHHELD}`, POLL_LOOKS],
    ["poll", `dalbo poll --relay=${WITHHELD} --self`, POLL_LOOKS],
    ["sliks receipts", `dalbo sliks receipts --self --relay ${WITHHELD}`, RECEIPTS_LOOKS],
    ["slices", `dalbo slices --changed --self --relay ${WITHHELD}`, CHANGED_LOOKS],
  ])("%s: %s, still a look", (name, typed, looks) => {
    expect(looks(ran(name, typed))).toBe("cl-vk7");
  });

  it.each([
    ["a withheld word where an agent goes", "dalbo poll <withheld>"],
    ["a withheld word after --check", 'dalbo poll cl-vk7 --check "<withheld>"'],
    ["a relay with no value, last", "dalbo poll cl-vk7 --relay"],
  ])("%s: no look", (_, typed) => {
    expect(POLL_LOOKS(ran("poll", typed))).toBeNull();
  });
});
