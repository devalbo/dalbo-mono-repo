import { describe, expect, it } from "vitest";
import { mostItCouldHave } from "#src/decide/workersFor.ts";
import { poolWorkspaceSchema } from "#src/machine.contract.ts";
import type { Suite } from "#src/sharedRecord.contract.ts";
import { having, runOf, suiteOf, upTo } from "#tests/helpers/rows.ts";

/** The number a refusal gives beside what the suite needs (slice-031h2, Design 2; cl-rp1's case 18). */

const HERE = runOf();
const THERE = runOf({ workspace: poolWorkspaceSchema.parse("bfg-mono-repo") });
const LIMITS = {
  inAll: 13,
  workspace: HERE.workspace,
  keptFromHeaviest: 4,
  heaviestFromSeconds: 200,
};

describe("the most a suite could ever have", () => {
  it.each([
    ["all there are, with nothing running", null, [], 13],
    ["all there are, whoever has them now", null, [having(THERE, upTo(13))], 13],
    [
      "less what another project's run left open has",
      null,
      [having(THERE, [1], { watching: 1 })],
      12,
    ],
    ["its own project's limit", 8, [having(THERE, [1], { watching: 1 })], 8],
    ["that, less what its own run left open has", 8, [having(HERE, [1, 2], { watching: 1 })], 6],
    ["what the heaviest may have, for one of them", null, [], 9, 200],
    ["none, where those left open have it all", 2, [having(HERE, upTo(3), { watching: 1 })], 0],
  ])("is %s", (_what, workspaceMost, running, most, usualSeconds?: Suite["usualSeconds"]) => {
    // Arrange
    const suite = suiteOf(HERE, { workspaceMost, usualSeconds: usualSeconds ?? null });

    // Act
    const could = mostItCouldHave(suite, running, LIMITS);

    // Assert
    expect(could).toBe(most);
  });
});
