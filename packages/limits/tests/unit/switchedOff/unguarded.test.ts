import { describe, expect, it } from "vitest";
import { type ConfigAt, switchedOffRun } from "../../../src/switchedOff/command.ts";
import { rulesOffIn } from "../../../src/switchedOff/rulesOff.ts";
import {
  heldSourceSchema,
  lintConfigSchema,
} from "../../../src/switchedOff/switchedOff.contract.ts";
import { fakePorts, fakePortsAt } from "../../helpers/fakePorts.ts";
import type { Fields, Words } from "#tests/helpers/written.ts";
import { found, judged, NEXT, RULE_OFF } from "./asked.ts";

/** What faults planted in slice-040 got by, at 2a04324b (cl-vk7, who wrote its checks and didn't build it). */

const CONFIG = "oxlint.config.ts";
const HELD = { correctness: "error", suspicious: "error", pedantic: "error" };
const offIn = (rules: Fields, text: Words) =>
  rulesOffIn(lintConfigSchema.parse({ rules }), heldSourceSchema.parse({ file: CONFIG, text }));
/** The root's config holding its categories, and any other turning a rule off. */
const configAt: ConfigAt = (_root, file) => {
  const config = file === CONFIG ? { categories: HELD } : { rules: { "no-eval": "off" } };
  return Promise.resolve(lintConfigSchema.safeParse(config));
};

describe("where a rule is turned off", () => {
  it.each(["off", "allow"])("is the line that turns it %s, not one that speaks of it", (word) => {
    // Arrange
    const text = `// no-eval has no use here\nexport default {\n  rules: { "no-eval": "${word}" },\n};\n`;

    // Act, Assert
    expect(offIn({ "no-eval": word }, text)).toMatchObject({ is: "read", found: [{ line: 3 }] });
  });

  it("isn't where a plugin's rule of the same name is", () => {
    // Arrange
    const text = 'export default { rules: { "typescript/no-eval": "off", ...others() } };\n';
    const rules = { "typescript/no-eval": "off", "no-eval": "off" };

    // Act, Assert
    expect(offIn(rules, text)).toMatchObject({ is: "not-in-text" });
  });
});

describe("a config in JSON with comments", () => {
  it("is held as any other", async () => {
    // Arrange
    const at = "packages/a/.oxlintrc.jsonc";
    const files = {
      "switched-off-checks.approved.json": '{ "approved": [] }',
      [CONFIG]: "export default {};\n",
      [at]: '{ "rules": { "no-eval": "off" } }\n',
    };

    // Act
    const report = await switchedOffRun([], fakePortsAt(fakePorts(files)), configAt);

    // Assert
    expect(report.exit).toBe(1);
    expect(report.lines[0]).toContain(`${at}:1: lint-rule-off no-eval`);
  });
});

describe("the last line's count of each kind", () => {
  it("is in one order, whichever was found first", () => {
    // Arrange
    const [one, other] = [found(RULE_OFF), found(NEXT)];

    // Act, Assert
    expect(judged([one, other]).last).toContain("1 coverage-hidden, 1 lint-rule-off");
    expect(judged([other, one]).last).toBe(judged([one, other]).last);
  });
});
