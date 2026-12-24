import { execFileSync } from "node:child_process";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { z } from "zod";
import {
  BFG_CATEGORIES,
  BFG_NAMED,
  BFG_OFF,
  BFG_PLUGINS,
} from "../../../../src/daily/lintCounts/bfgBase.ts";
import {
  DAILY_LINT_OVERRIDES,
  DAILY_LINT_RULES,
  SMELLS,
} from "../../../../src/daily/lintCounts/dailyLint.ts";
import { DAILY_RULES } from "../../../../src/daily/lintCounts/dailyRules.ts";

/**
 * The dailies' list against bfg-mono-repo's settings, `pnpm check`'s own, and the rules this oxlint has (slice-023b): so
 * an upgrade's new rule is seen here, and named with its mark or left out with why.
 */

const ROOT = join(import.meta.dirname, "..", "..", "..", "..", "..", "..");
const oxlint = (...args: Parameters<typeof execFileSync>[1] & readonly unknown[]): unknown =>
  JSON.parse(
    execFileSync(join(ROOT, "node_modules/.bin/oxlint"), args, { cwd: ROOT, encoding: "utf8" }),
  );

const registrySchema = z.array(
  z.object({ scope: z.string(), value: z.string(), category: z.string() }),
);
const REGISTRY = registrySchema.parse(oxlint("--rules", "-f", "json")).map((rule) => ({
  name: `${rule.scope.replaceAll("_", "-")}/${rule.value}`,
  plugin: rule.scope.replaceAll("_", "-"),
  category: rule.category,
}));

/** What `pnpm check` holds, by oxlint's own reading of its settings: eslint's are given with no plugin. */
const heldSchema = z.object({ rules: z.record(z.string(), z.unknown()) });
const HELD: ReadonlySet<unknown> = new Set(
  Object.entries(heldSchema.parse(oxlint("-c", "oxlint.config.ts", "--print-config")).rules)
    .filter(([, level]) => level !== "allow" && level !== "off")
    .map(([name]) => (name.includes("/") ? name : `eslint/${name}`)),
);

/** bfg has it on, and the dailies don't, each with why. */
const LEFT_OUT = new Map([
  [
    "import/no-nodejs-modules",
    "the Node fence of oxlint.config.ts holds it, by package and by file",
  ],
]);

const LISTED: ReadonlySet<unknown> = new Set(DAILY_RULES.map(({ rule }) => rule));
const plugins: ReadonlySet<unknown> = new Set(["eslint", ...BFG_PLUGINS]);
const categories: ReadonlySet<unknown> = new Set(BFG_CATEGORIES);
const BFG_ON = new Set([
  ...REGISTRY.filter(
    ({ name, plugin, category }) =>
      plugins.has(plugin) && categories.has(category) && !BFG_OFF.has(name),
  ).map(({ name }) => name),
  ...Object.keys(BFG_NAMED),
]);

describe("the dailies' rules", () => {
  it("are each of bfg's, but what the check holds and what's left out with why", () => {
    const missing = [...BFG_ON].filter(
      (rule) => !LISTED.has(rule) && !HELD.has(rule) && !LEFT_OUT.has(rule),
    );
    expect(missing).toEqual([]);
  });

  it("are none of the check's, but the smells, which are held tighter here", () => {
    const smells: ReadonlySet<unknown> = new Set(Object.keys(SMELLS));
    const twice = DAILY_RULES.filter(({ rule }) => HELD.has(rule) && !smells.has(rule));
    expect(twice).toEqual([]);
  });

  it("are bfg's and the smells alone, each named once, and none that's left out", () => {
    const known = new Set([...BFG_ON, ...Object.keys(SMELLS)]);
    expect(DAILY_RULES.filter(({ rule }) => !known.has(rule) || LEFT_OUT.has(rule))).toEqual([]);
    expect(LISTED.size).toBe(DAILY_RULES.length);
  });

  it("are each turned on, at warn, by the config, and nothing else is", () => {
    const [inTests] = DAILY_LINT_OVERRIDES;
    const on = { ...inTests?.rules, ...DAILY_LINT_RULES };
    expect(new Set(Object.keys(on))).toEqual(LISTED);
    expect(Object.values(on).map((level) => [level].flat()[0])).toEqual(
      DAILY_RULES.map(() => "warn"),
    );
  });
});

describe("the smells", () => {
  it("are read at the numbers they had, and never in tests", () => {
    expect(DAILY_LINT_RULES).toMatchObject({
      "eslint/max-params": ["warn", { max: 3 }],
      "eslint/max-lines": ["warn", { max: 200, skipBlankLines: true, skipComments: true }],
    });
    const [inTests] = DAILY_LINT_OVERRIDES;
    const off = Object.entries(inTests?.rules ?? {}).filter(([, level]) => String(level) === "off");
    expect(off.map(([rule]) => rule)).toEqual(Object.keys(SMELLS));
  });
});
