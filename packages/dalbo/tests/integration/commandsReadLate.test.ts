import { describe, expect, it } from "vitest";
import { ranIn, rowsOf } from "#tests/helpers/commandsRun.ts";
import { dalbo, setUpWorkspace } from "#tests/helpers/realDalbo.ts";

/**
 * slice-013a, R13 (cl-rv1's verification): Design 24 as amended 2026-12-14 (cl-albo1 msg 253), a
 * write's row in its own write, a read's to the pending file, written in by its author's next write.
 * Read back through `facts export`, as R1 to R12 are.
 */

const SPAWNS_MS = 120_000;
const AS = { DALBO_AUTHOR: "devalbo" } as const;

describe("R13: a read's row reaches the store at its author's next write (Design 24, amended 2026-12-14)", () => {
  it(
    "not before, not by another's write, then once",
    async () => {
      const workspace = await setUpWorkspace("sqlite");
      await dalbo(workspace, ["slice", "add", "--name", "one"], AS);
      await expect(dalbo(workspace, ["slices"], AS)).resolves.toMatchObject({ code: 0 });
      const ran = await ranIn(workspace, {}, []);
      expect(rowsOf(ran, "slices")).toHaveLength(0);
      const byAnother = await ranIn(workspace, {}, ["cl-vk7"]);
      expect(rowsOf(byAnother, "slices")).toHaveLength(0);
      const rows = await ranIn(workspace, {}, ["devalbo"]);
      expect(rowsOf(rows, "slices")).toMatchObject([{ author: "devalbo", commandOutcome: "done" }]);
      expect(rowsOf(rows, "slice add")).toHaveLength(1);
      const again = await ranIn(workspace, {}, ["devalbo"]);
      expect(rowsOf(again, "slices")).toHaveLength(1);
    },
    SPAWNS_MS,
  );
});
