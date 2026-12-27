import { join } from "node:path";
import { type FilePath, filePathSchema, fileTextSchema } from "dalbo-facts";
import type { FullStore } from "#tests/stress/judging/setting.ts";
import { printedBy } from "#tests/stress/running/byItself.ts";

const FILLER = filePathSchema.parse(join(import.meta.dirname, "fillNow.ts"));

/** Fills a workspace's store with `rows` of a repo's usual ones, `told` of each part kept (slice-033c). */
export const filled = async (
  workspace: FilePath,
  rows: FullStore["rows"],
  told: () => Promise<void>,
): Promise<void> => {
  await printedBy([FILLER, workspace, fileTextSchema.parse(String(rows))], told);
};
