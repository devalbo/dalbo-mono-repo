import { describe, expect, it } from "vitest";
import { keptRun } from "#tests/unit/sliks/keptRun.ts";
import { CHANGED_LOOKS } from "../../../../src/cli/sliceCli.ts";
import { POLL_LOOKS as pollLooks } from "../../../../src/poll/pollWords.ts";
import { RECEIPTS_LOOKS } from "../../../../src/sliks/reads/receiptsCli.ts";

/**
 * A look kept with a value withheld (slice-012d, Design 6; slice-012a, A1): a `--relay` is kept as
 * `<withheld: a relay address>`, which no relay's brand reads back. The look still counts, read
 * without the option whose value was withheld, since no look turns on one; found by cl-vk7's
 * review of the verification, where every `slices` scenario runs with the tests' relay.
 */

const WITHHELD = '"<withheld: a relay address>"';

describe("a look kept with its relay withheld", () => {
  it.each([
    ["poll", `dalbo poll cl-vk7 --relay ${WITHHELD}`, pollLooks],
    ["poll", `dalbo poll --relay=${WITHHELD} --self`, pollLooks],
    ["sliks receipts", `dalbo sliks receipts --self --relay ${WITHHELD}`, RECEIPTS_LOOKS],
    ["slices", `dalbo slices --changed --self --relay ${WITHHELD}`, CHANGED_LOOKS],
  ])("%s: %s, still a look", (name, typed, looks) => {
    // Act, Assert
    expect(looks(keptRun("cl-vk7", name, typed))).toBe("cl-vk7");
  });

  it.each([
    ["a withheld word where an agent goes", "dalbo poll <withheld>"],
    ["a withheld word after --check", 'dalbo poll cl-vk7 --check "<withheld>"'],
    ["a relay with no value, last", "dalbo poll cl-vk7 --relay"],
  ])("%s: no look", (_, typed) => {
    // Act, Assert
    expect(pollLooks(keptRun("cl-vk7", "poll", typed))).toBeNull();
  });
});
