import { buildReport } from "../commands/report.ts";
import { jsonSchemaOf, REPORT_NAMES, reportNameSchema } from "../reports/schema.ts";
import { argument, command, constant, longestMatch, object, optional, string } from "@optique/core";
import {
  flagged,
  type Handler,
  PASSED,
  refuse,
  settle,
  storeOf,
  storeWords,
  taking,
  valued,
} from "./args.ts";
import { renderReport } from "./renderReport.ts";

export const REPORT_USAGE = `reports (built from the store, each checked against its contract):
  dalbo status [--json]       everything at a glance: runs, slots, hand-offs, slices, agents, unacked,
                             beliefs
  dalbo report status|runs|tasks|smells|agents|beliefs|trace [--since 7d|24h|<date>]
         [--project p] [--agent a] [--slice s] [--repo <name>|all] [--json] [store]
                             a report for the terminal, or with --json the report object itself;
                             about this repo unless --repo names another, or all
  dalbo report schema <name>  a report's contract, as JSON Schema`;

/** `dalbo report schema <name>`, or `dalbo report <name>` with its filters. */
const reportWords = longestMatch(
  command(
    "schema",
    object({ asked: constant("schema"), of: optional(argument(string({ metavar: "NAME" }))) }),
  ),
  object({
    asked: constant("report"),
    name: optional(argument(string({ metavar: "NAME" }))),
    since: valued("--since", "WHEN"),
    project: valued("--project", "PROJECT"),
    repo: valued("--repo", "REPO"),
    agent: valued("--agent", "AGENT"),
    slice: valued("--slice", "SLICE"),
    json: flagged("--json"),
    ...storeWords,
  }),
);

/** `dalbo report <name>`, `dalbo report schema <name>`. */
const runReport = taking(reportWords, REPORT_USAGE, async (ctx, asked, cwd) => {
  if (asked.asked === "schema") {
    const known = reportNameSchema.safeParse(asked.of);
    if (!known.success) {
      return refuse(ctx, {
        code: "REPORT_UNKNOWN",
        message: `report schema ${String(asked.of)}: use one of ${REPORT_NAMES.join(", ")}`,
      });
    }
    ctx.print(JSON.stringify(jsonSchemaOf(known.data), null, 2));
    return PASSED;
  }
  const { name, since, project, repo, agent, slice } = asked;
  const ask = { name, since, project, repo, agent, slice };
  return settle(ctx, await buildReport(ctx, cwd, storeOf(asked), ask), (report) => {
    ctx.print(asked.json === true ? JSON.stringify(report, null, 2) : renderReport(report));
    return PASSED;
  });
});

/** The report commands, for main's table. */
export const REPORT_HANDLERS: Readonly<Record<string, Handler>> = {
  report: runReport,
  status: (ctx, rest, cwd) => runReport(ctx, ["status", ...rest], cwd),
};
