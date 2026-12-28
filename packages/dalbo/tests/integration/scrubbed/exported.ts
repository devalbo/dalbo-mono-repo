import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { expect } from "vitest";
import type { DalboFacts, FactType, FilePath } from "dalbo-facts";
import { filesOf } from "../../../src/facts/export/zip.ts";
import { type RanRow, rowsOfCsv } from "../../helpers/commandsRun.ts";
import { dalbo, freshFolder } from "../../helpers/realDalbo.ts";

/**
 * Every row of one kind the workspace's store holds (`runStarted`, `sliceStateSet`), through
 * `facts export` as `devalbo`, as anyone outside dalbo would read it: for slice-012a's checks of
 * the fields past `commandRan` (V3's `targetsTyped`, V7's note).
 */
export const exportedRows = async (
  workspace: FilePath,
  kind: FactType<DalboFacts>,
): Promise<readonly RanRow[]> => {
  const zip = join(await freshFolder(), "rows.zip");
  const exported = await dalbo(workspace, ["facts", "export", zip], { DALBO_AUTHOR: "devalbo" });
  expect(exported.code, exported.stdout + exported.stderr).toBe(0);
  const read = filesOf(new Uint8Array(await readFile(zip)));
  if (read.is === "refused") throw new Error(`the export can't be read: ${read.why}`);
  const file = read.files.find(({ name }) => name === `${kind}.csv`);
  if (file === undefined) throw new Error(`the export has no ${kind}.csv`);
  return rowsOfCsv(new TextDecoder().decode(file.bytes));
};
