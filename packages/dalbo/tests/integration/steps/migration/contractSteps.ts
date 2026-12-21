import { type DataTable, type DocString, Given, Then, When } from "quickpickle";
import { filePathSchema } from "../../../../src/adapters/ports.ts";
import {
  agentNameSchema,
  commitSchema,
  slikNumberSchema,
  timestampSchema,
} from "../../../../src/facts/kinds/brands.ts";
import type { Scenario } from "../../../helpers/featureWorld.ts";
import {
  migrationReportLineSchema,
  timePlacingRuleSchema,
} from "../../../../scripts/migrate-boxes/migrate.contract.ts";

/**
 * slice-012f's step sentences, stubs (the contract as code): each parses what it captures into the branded type the
 * contract gives it, then throws. Loaded by no config till the verifier writes the bodies; the meaning is the
 * contract's table, the body the verifier's, in place.
 */

const notYet = (what: string): never => {
  throw new Error(`not implemented: ${what} (slice-012f's contract)`);
};

Given(/^the boxes at commit (\S+) hold:$/u, (_world: Scenario, commit: string, files: DataTable) =>
  notYet(`the boxes at ${commitSchema.parse(commit)}, ${files.raw().length} rows`),
);

Given(
  /^the box file (\S+) at commit (\S+) holds:$/u,
  (_world: Scenario, path: string, commit: string, text: DocString) =>
    notYet(
      `${filePathSchema.parse(path)} at ${commitSchema.parse(commit)}, ${text.length} characters`,
    ),
);

Given(/^the slik pages are (on|off)$/u, (_world: Scenario, onOff: string) =>
  notYet(`the slik pages ${onOff === "on" ? "on" : "off"}`),
);

When(/^(\S+) runs the migration at (\S+)$/u, (_world: Scenario, agent: string, commit: string) =>
  notYet(`${agentNameSchema.parse(agent)} runs the migration at ${commitSchema.parse(commit)}`),
);

Then(/^(\S+)'s box is all rows, or listed$/u, (_world: Scenario, agent: string) =>
  notYet(`${agentNameSchema.parse(agent)}'s box all rows, or listed`),
);

Then("every box is all rows, or listed", (_world: Scenario) =>
  notYet("every box all rows, or listed"),
);

Then(
  "each message rendered from the rows equals its file but for the differences listed",
  (_world: Scenario) => notYet("each message rendered equal to its file"),
);

Then(
  /^the report has an? (\S+) line for (\S+) msg (\d+)$/u,
  (_world: Scenario, kind: string, writer: string, n: string) =>
    notYet(
      `a ${migrationReportLineSchema.options.map((o) => o.shape.kind.value).find((k) => k === kind) ?? "?"} line for ${agentNameSchema.parse(writer)} msg ${slikNumberSchema.parse(Number(n))}`,
    ),
);

Then(
  /^(\S+) has seen (\S+) msg (\d+) at (\S+) by (\S+)$/u,
  (_world: Scenario, agent: string, writer: string, n: string, time: string, rule: string) =>
    notYet(
      `${agentNameSchema.parse(agent)} saw ${agentNameSchema.parse(writer)} msg ${slikNumberSchema.parse(Number(n))} at ${timestampSchema.parse(time)} by ${timePlacingRuleSchema.parse(rule)}`,
    ),
);

Then("nothing is written", (_world: Scenario) => notYet("nothing written"));
