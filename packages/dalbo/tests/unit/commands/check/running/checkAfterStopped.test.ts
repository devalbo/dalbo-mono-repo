import { commandNameSchema } from "dalbo-facts";
import { describe, expect, it } from "vitest";
import type { ChecksOutside } from "#src/commands/check/checkPorts.ts";
import { exitedSchema } from "#src/commands/check/dalboCheck.contract.ts";
import { checksStoodIn } from "#tests/helpers/across/checks/checksStoodIn.ts";
import { IN_REPO, offered } from "#tests/helpers/across/checks/offering.ts";
import { cli } from "#tests/helpers/cli.ts";
import { fakeContext } from "#tests/helpers/fakeContext.ts";

/** `dalbo check`, run by one whose write was stopped before it (slice-062g): its run is in the checks' own logs, and it opens no store. */

const endsWithThree: ChecksOutside["starts"] = () => Promise.resolve(exitedSchema.parse(3));

describe("dalbo check, its author's write stopped before it", () => {
  it("ends as the checks do, says nothing of the write, and leaves it to the next that writes", async () => {
    // Arrange
    const fake = fakeContext({
      files: IN_REPO,
      author: "cl-vk7",
      noted: commandNameSchema.parse("slice add"),
      failingCommit: true,
      failTimes: 1,
    });
    await cli(fake, "slice", "add", "--name", "first");
    const processes = { ...fake.ctx.processes, run: offered };
    const checking = { ...fake.ctx, processes, checks: checksStoodIn({ starts: endsWithThree }) };

    // Act
    const checked = await cli({ ...fake, ctx: checking }, "check");
    const next = await cli(fake, "slice", "add", "--name", "second");

    // Assert
    expect([checked.code, next.code]).toStrictEqual([3, 0]);
    expect(checked.printed.join("\n")).not.toContain("slice add");
    expect(fake.printedError.join("\n")).toMatch(
      /^dalbo: your slice add of 00:00 is in every store/mu,
    );
  });
});
