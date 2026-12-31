import { Buffer } from "node:buffer";
import { counted, type DeepReadonly, defaultBranded, type Inferred } from "dalbo-brands";
import type { FileText } from "dalbo-limits";
import { z } from "zod";
import { type Offset, offsetSchema } from "#src/codeSmells/bucket/bucket.contract.ts";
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
export const rulesRunSchema = counted("how many rules oxlint ran", z.number());
export const filesReadSchema = counted(
  "how many files oxlint read",
  z.int().positive("oxlint read no file"),
);
const MARKS = new Map(DAILY_RULES.map(({ rule, mark }) => [rule, mark]));
/** `eslint(max-params)`, as a warning names its rule. */
const CODE = /^(?<plugin>[\w-]+)\((?<name>[\w-]+)\)$/u;
/** A plugin a warning names otherwise than the settings do. */
const pluginSchema = defaultBranded("LintPluginName", z.string()).schema();
const PLUGINS = new Map([[pluginSchema.parse("react-hooks"), pluginSchema.parse("react")]]);

/** A warning's rule. One not of the list is refused, as one of a file oxlint couldn't parse, which has no rule. */
const ruleSchema = codeSchema.transform((code, context) => {
  const { plugin, name } = CODE.exec(code)?.groups ?? {};
  const known = PLUGINS.get(pluginSchema.parse(plugin ?? ""));
  const rule = lintRuleNameSchema.safeParse(`${known ?? plugin}/${name}`);
  if (rule.success && MARKS.has(rule.data)) return rule.data;
  context.addIssue(`oxlint warned of what isn't on the dailies' list: ${code}`);
  return z.NEVER;
});

/** What `oxlint -f json` prints, as far as it's read here. */
const reportSchema = z.object({
  number_of_rules: rulesRunSchema,
  number_of_files: filesReadSchema,
  diagnostics: z.array(
    z.object({
      code: ruleSchema,
      filename: lintedSchema,
      labels: z.array(z.object({ span: z.object({ line: siteLineSchema, offset: offsetSchema }) })),
    }),
  ),
});
const packageSchema = z.object({
  version: defaultBranded("OxlintPackageVersion", z.string()).schema(),
});

const inPackageSchema = lintedSchema.refine((file) => file.startsWith("packages/"), {
  error: ({ input }) => `not in a package: ${String(input)}`,
});
/** Two folders deep under `src/`, one elsewhere, none for a file straight in its package. */
const folderOf = (file: Linted): Folder => {
  const [, name, part, ...rest] = inPackageSchema.parse(file).split("/");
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
  readonly at: Offset;
}

/** What a run was asked for: how many rules, and over how many files, or null where they weren't counted. */
interface Ran {
  readonly rules: Inferred<typeof rulesRunSchema>;
  readonly files: Inferred<typeof filesReadSchema> | null;
}

/** oxlint's report, refused where it ran or read other than it was asked: it says nothing of a rule or a file it leaves out. */
const reportOf = ({ rules, files }: Ran) =>
  reportSchema.superRefine(({ number_of_rules: ran, number_of_files: read }, context) => {
    if (ran !== rules)
      context.addIssue(`oxlint ran ${String(ran)} rules, and the list has ${String(rules)}`);
    if (files !== null && read !== files)
      context.addIssue(`oxlint read ${String(read)} files, and was given ${String(files)}`);
  });

/** Every one oxlint printed; it throws where a rule or a file it was asked for wasn't read, or a file couldn't be parsed. */
export const findsOf = (printed: LintOutput, ran: Ran): readonly LintFind[] =>
  reportOf(ran)
    .parse(JSON.parse(printed))
    .diagnostics.map(({ code: rule, filename, labels }) => ({
      rule,
      mark: MARKS.get(rule),
      file: filename,
      line: labels[0]?.span.line ?? siteLineSchema.parse(1),
      at: labels[0]?.span.offset ?? offsetSchema.parse(0),
    }));

/** Those of the dailies' rules. Without `--type-aware` some of them don't run. */
export const findsIn = (printed: LintOutput): readonly LintFind[] =>
  findsOf(printed, { rules: rulesRunSchema.parse(DAILY_RULES.length), files: null });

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
