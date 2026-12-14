import { describe, expect, it } from "vitest";
import { ranIn, rowsOf } from "../helpers/commandsRun.ts";
import { dalbo, setUpWorkspace } from "../helpers/realDalbo.ts";

/**
 * slice-013a, R13 (cl-rv1's verification): Design 24 as amended 2026-12-14 (cl-albo1 msg 253), a
 * write's row in its own write, a read's to the pending file, written in by its author's next write.
 * Read back through `facts export`, as R1 to R12 are. Expected to fail until slice-013a's code is there.
 */

const SPAWNS_MS = 180_000;
const AS = { DALBO_AUTHOR: "devalbo" } as const;

describe("R13: a read's row reaches the store at its author's next write (Design 24, amended 2026-12-14)", () => {
  it.fails(
    "not before, not by another's write, then once",
    async () => {
      const workspace = await setUpWorkspace("sqlite");
      await dalbo(workspace, ["slice", "add", "--name", "one"], AS);
      expect(await dalbo(workspace, ["slices"], AS)).toMatchObject({ code: 0 });
      expect(rowsOf(await ranIn(workspace, {}, []), "slices")).toHaveLength(0);
      expect(rowsOf(await ranIn(workspace, {}, ["cl-vk7"]), "slices")).toHaveLength(0);
      const rows = await ranIn(workspace);
      expect(rowsOf(rows, "slices")).toMatchObject([{ author: "devalbo", commandOutcome: "done" }]);
      expect(rowsOf(rows, "slice add")).toHaveLength(1);
      expect(rowsOf(await ranIn(workspace), "slices")).toHaveLength(1);
    },
    SPAWNS_MS,
  );
});
