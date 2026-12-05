import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { buildReport } from "../../../src/commands/report.ts";
import { jsonSchemaOf, REPORT_NAMES, REPORT_SCHEMAS } from "../../../src/reports/schema.ts";
import { as, dataOf } from "../../helpers/coord.ts";
import { reportContext } from "../../helpers/reports.ts";

const CONTRACTS = join(import.meta.dirname, "../../../contracts/reports");

describe("report contracts", () => {
  it.each(REPORT_NAMES)(
    "%s: the committed JSON Schema is the code's (pnpm --filter dalbo contracts rewrites it)",
    async (name) => {
      const committed: unknown = JSON.parse(
        await readFile(join(CONTRACTS, `${name}.v1.schema.json`), "utf8"),
      );
      expect(committed).toEqual(jsonSchemaOf(name));
    },
  );

  it.each(REPORT_NAMES)(
    "%s: built from a full store, it keeps its contract, as the example shows",
    async (name) => {
      const { ctx } = await reportContext();
      const report = dataOf(
        await buildReport(ctx, "/repo", as(), { name, since: undefined, project: undefined }),
      );
      expect(REPORT_SCHEMAS[name].safeParse(report).success).toBe(true);
      await expect(`${JSON.stringify(report, null, 2)}\n`).toMatchFileSnapshot(
        join(CONTRACTS, "examples", `${name}.json`),
      );
    },
  );
});
