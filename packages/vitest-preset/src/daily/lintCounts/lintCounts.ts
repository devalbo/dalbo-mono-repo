import { Buffer } from "node:buffer";
import type { DeepReadonly, Inferred } from "dalbo-brands";
import { z } from "zod";
import { DAILY_RULES } from "./dailyRules.ts";
import {
  type DailyLintCounts,
  dailyLintCountsSchema,
  lintFolderSchema,
  lintRuleNameSchema,
} from "./lintCounts.contract.ts";

/** oxlint's report on the dailies' rules, as the counts a day keeps (slice-023b). */

type Folder = Inferred<typeof lintFolderSchema>;
type Rule = Inferred<typeof lintRuleNameSchema>;

const textSchema = z.string();
/** What `oxlint -f json` prints, as far as it's read here. */
const reportSchema = z.object({
  number_of_rules: z.unknown(),
  number_of_files: z.int().positive("oxlint read no file"),
  diagnostics: z.array(z.object({ code: textSchema, filename: textSchema })),
});
const packageSchema = z.object({ version: textSchema });

const MARKS = new Map(DAILY_RULES.map(({ rule, mark }) => [rule, mark]));
/** `eslint(max-params)`, as a warning names its rule. */
const CODE = /^(?<plugin>[\w-]+)\((?<name>[\w-]+)\)$/u;
/** A plugin a warning names otherwise than the settings do. */
const PLUGINS: ReadonlyMap<unknown, "react"> = new Map([["react-hooks", "react"]]);

/** A warning not of the list is refused, as one of a file oxlint couldn't parse, which has no rule. */
const ruleOf = (code: unknown): Rule => {
  const { plugin, name } = CODE.exec(String(code))?.groups ?? {};
  const rule = lintRuleNameSchema.safeParse(`${PLUGINS.get(plugin) ?? plugin}/${name}`);
  if (!rule.success || !MARKS.has(rule.data))
    throw new Error(`oxlint warned of what isn't on the dailies' list: ${String(code)}`);
  return rule.data;
};

/** Two folders deep under `src/`, one elsewhere, none for a file straight in its package. */
const folderOf = (filename: unknown): Folder => {
  const [top, name, part, ...rest] = String(filename).split("/");
  if (top !== "packages") throw new Error(`not in a package: ${String(filename)}`);
  if (rest.length === 0) return lintFolderSchema.parse(name);
  const deep = part === "src" && rest.length > 1 ? [rest[0]] : [];
  return lintFolderSchema.parse([name, part, ...deep].join("/"));
};

const inByteOrder = <Value>(entries: Iterable<readonly [PropertyKey, Value]>) =>
  Object.fromEntries(
    [...entries].toSorted(([one], [other]) =>
      Buffer.compare(Buffer.from(String(one)), Buffer.from(String(other))),
    ),
  );

export const lintCountsOf = (given: {
  readonly oxlintPackage: unknown;
  readonly report: unknown;
}): DailyLintCounts => {
  const { number_of_rules: rulesRun, diagnostics } = reportSchema.parse(given.report);
  // Without `--type-aware` some don't run, and oxlint says nothing.
  if (rulesRun !== DAILY_RULES.length)
    throw new Error(`oxlint ran ${String(rulesRun)} rules, and the list has ${DAILY_RULES.length}`);
  const found = diagnostics.map(({ code, filename }) => ({
    rule: ruleOf(code),
    folder: folderOf(filename),
  }));
  const design = Map.groupBy(
    found.filter(({ rule }) => MARKS.get(rule) === "design"),
    ({ rule }) => rule,
  );
  const byFolder = (warnings: DeepReadonly<typeof found>) =>
    inByteOrder(
      [...Map.groupBy(warnings, ({ folder }) => folder)].map(([folder, all]) => [
        folder,
        all.length,
      ]),
    );
  return dailyLintCountsSchema.parse({
    oxlintVersion: packageSchema.parse(given.oxlintPackage).version,
    rulesRun,
    design: inByteOrder([...design].map(([rule, warnings]) => [rule, byFolder(warnings)])),
    layoutTotal: found.filter(({ rule }) => MARKS.get(rule) === "layout").length,
  });
};
