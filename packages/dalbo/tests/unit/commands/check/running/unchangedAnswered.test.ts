import { describe, expect, it } from "vitest";
import { runCli } from "#src/cli/commands.ts";
import { cliWordSchema } from "#src/cli/words.ts";
import type { ChecksOutside } from "#src/commands/check/checkPorts.ts";
import { exitedSchema } from "#src/commands/check/dalboCheck.contract.ts";
import { checksStoodIn } from "#tests/helpers/across/checks/checksStoodIn.ts";
import { runStart, unchanged } from "#tests/helpers/across/checks/checksTold.ts";
import { IN_REPO, offered } from "#tests/helpers/across/checks/offering.ts";
import { fakeContext, path } from "#tests/helpers/fakeContext.ts";

/** `dalbo check` where there was nothing to run (slice-003a4, amendment 1). */

const STORE = "/stores/a-repo";

describe("dalbo check, typed where nothing has changed", () => {
  it("is answered in one line, and passes", async () => {
    // Arrange
    const { ctx, files, printed, printedError } = fakeContext({
      files: { ...IN_REPO, [`${STORE}/dalbo-store.json`]: "{}" },
      testStoreDir: STORE,
      author: "cl-vk7",
      clock: [Date.parse("2026-12-28T02:14:00.000Z")],
    });
    const starts: ChecksOutside["starts"] = () => {
      const told = `${STORE}/check-reports/${runStart().run}/told.jsonl`;
      files.set(told, `${JSON.stringify(unchanged())}\n`);
      return Promise.resolve(exitedSchema.parse(0));
    };
    const checks = checksStoodIn({ starts, adds: () => Promise.resolve() });

    // Act
    const exit = await runCli(
      { ...ctx, processes: { ...ctx.processes, run: offered }, checks },
      [cliWordSchema.parse("check")],
      path("/repo"),
    );

    // Assert
    expect({ exit, printed, printedError }).toStrictEqual({
      exit: 0,
      printed: [
        "nothing has changed since 98f885d4, and this computer has no run of it that passed",
      ],
      printedError: [],
    });
  });
});
