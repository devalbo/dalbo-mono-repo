import { Buffer } from "node:buffer";
import { counted, type DeepReadonly, defaultBranded, type Inferred } from "dalbo-brands";
import type { FileText } from "dalbo-limits";
import { z } from "zod";
import { type LintOutput, siteLineSchema } from "#src/codeSmells/counts.ts";
import { DAILY_RULES } from "./dailyRules.ts";
import {
  type DailyLintCounts,
  dailyLintCountsSchema,
  lintFolderSchema,
  type LintRule,
  lintRuleNameSchema,
} from "./lintCounts.contract.ts";

/** oxlint's report on the dailies' rules, as the counts a day keeps (slice-023b). */

type Folder = Inferred<typeof lintFolderSchema>;

const codeSchema = defaultBranded("LintCode", z.string()).schema();
const lintedSchema = defaultBranded("LintedPath", z.string()).schema();
type Linted = Inferred<typeof lintedSchema>;
const rulesRunSchema = counted("how many rules oxlint ran", z.number());
/** What `oxlint -f json` prints, as far as it's read here. */
const reportSchema = z.object({
  number_of_rules: rulesRunSchema,
  number_of_files: z.int().positive("oxlint read no file"),
  diagnostics: z.array(
    z.object({
      code: codeSchema,
      filename: lintedSchema,
      labels: z.array(z.object({ span: z.object({ line: siteLineSchema }) })),
    }),
  ),
});
const packageSchema = z.object({ version: z.string() });

const MARKS = new Map(DAILY_RULES.map(({ rule, mark }) => [rule, mark]));
/** `eslint(max-params)`, as a warning names its rule. */
const CODE = /^(?<plugin>[\w-]+)\((?<name>[\w-]+)\)$/u;
/** A plugin a warning names otherwise than the settings do. */
const PLUGINS = new Map([["react-hooks", "react"]]);

/** A warning not of the list is refused, as one of a file oxlint couldn't parse, which has no rule. */
const ruleOf = (code: Inferred<typeof codeSchema>): LintRule => {
  const { plugin, name } = CODE.exec(code)?.groups ?? {};
  const rule = lintRuleNameSchema.safeParse(`${PLUGINS.get(plugin ?? "") ?? plugin}/${name}`);
  if (!rule.success || !MARKS.has(rule.data))
    throw new Error(`oxlint warned of what isn't on the dailies' list: ${code}`);
  return rule.data;
};

/** Two folders deep under `src/`, one elsewhere, none for a file straight in its package. */
const folderOf = (file: Linted): Folder => {
  const [top, name, part, ...rest] = file.split("/");
  if (top !== "packages") throw new Error(`not in a package: ${file}`);
  if (rest.length === 0) return lintFolderSchema.parse(name);
  const deep = part === "src" && rest.length > 1 ? [rest[0]] : [];
  return lintFolderSchema.parse([name, part, ...deep].join("/"));
};

/** One place a rule of the list flags, and which kind of rule it is. */
export interface LintFind {
  readonly rule: LintRule;
  readonly mark: (typeof DAILY_RULES)[number]["mark"] | undefined;
  readonly file: Linted;
  readonly line: Inferred<typeof siteLineSchema>;
}

/** Every one oxlint printed; it throws where a rule didn't run, or a file couldn't be parsed. */
export const findsIn = (printed: LintOutput): readonly LintFind[] => {
  const report = reportSchema.parse(JSON.parse(printed));
  // Without `--type-aware` some don't run, and oxlint says nothing.
  if (report.number_of_rules !== DAILY_RULES.length)
    throw new Error(
      `oxlint ran ${String(report.number_of_rules)} rules, and the list has ${String(DAILY_RULES.length)}`,
    );
  return report.diagnostics.map(({ code, filename, labels }) => {
    const rule = ruleOf(code);
    return {
      rule,
      mark: MARKS.get(rule),
      file: filename,
      line: labels[0]?.span.line ?? siteLineSchema.parse(1),
    };
  });
};

const inByteOrder = <Value>(entries: Iterable<readonly [PropertyKey, Value]>) =>
  Object.fromEntries(
    [...entries].toSorted(([one], [other]) =>
      Buffer.compare(Buffer.from(String(one)), Buffer.from(String(other))),
    ),
  );

interface Printed {
  readonly oxlintPackage: FileText;
  readonly report: LintOutput;
}

export const lintCountsOf = ({ oxlintPackage, report }: Printed): DailyLintCounts => {
  const found = findsIn(report).map((find) => ({ ...find, folder: folderOf(find.file) }));
  const design = Map.groupBy(
    found.filter(({ mark }) => mark === "design"),
    ({ rule }) => rule,
  );
  const byFolder = (finds: DeepReadonly<typeof found>) =>
    inByteOrder(
      [...Map.groupBy(finds, ({ folder }) => folder)].map(([folder, all]) => [folder, all.length]),
    );
  return dailyLintCountsSchema.parse({
    oxlintVersion: packageSchema.parse(JSON.parse(oxlintPackage)).version,
    rulesRun: DAILY_RULES.length,
    design: inByteOrder([...design].map(([rule, finds]) => [rule, byFolder(finds)])),
    layoutTotal: found.filter(({ mark }) => mark === "layout").length,
  });
};
