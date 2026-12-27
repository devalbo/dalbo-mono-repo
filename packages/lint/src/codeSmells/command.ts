/** From bfg-mono-repo's tooling/scripts/src/ratchets/codeSmells/command.ts at 7ce6e0de0. */
import { parseArgs } from "node:util";
import { shownWords } from "dalbo-brands";
import type { ShownWords } from "dalbo-brands";
import { failing, fileTextSchema, folderPathSchema, passing, readJson, unable } from "dalbo-limits";
import type { CheckReport, FileText, FolderPath, PortsAt, RepoPath } from "dalbo-limits";
import { z } from "zod";
import {
  LIST_FILE,
  listedTwice,
  listRaised,
  listToday,
  smellCounts,
  smellsJudged,
} from "./check.ts";
import { codeSmellsListSchema } from "./codeSmells.contract.ts";
import type { CodeSmellsList, SmellSite } from "./codeSmells.contract.ts";
import { HELD, sitesIn } from "./counts.ts";
import type { LintOutput } from "./counts.ts";

/**
 * code-smells, `node packages/lint/bin/codeSmells.ts` (slice-023a): oxlint with the plugin's rules alone over every
 * package's TypeScript and the root's, each count held to the root's list; or, with `--today`, the list brought down to
 * today's counts, and up only by `--raise` with the words that approve it.
 */

export const USAGE = shownWords(
  'usage: node packages/lint/bin/codeSmells.ts [--today [[--raise] --approved-by "<who, when, in their words>"]] [<root>] [--json]',
);

export interface SmellsPorts {
  readonly portsAt: PortsAt;
  /** What oxlint prints of `files` at a root, by the check's own config. */
  readonly lintAt: (root: FolderPath, files: readonly RepoPath[]) => LintOutput;
  readonly writeList: (root: FolderPath, text: FileText) => void;
}

const askedSchema = z
  .object({
    values: z.object({
      today: z.boolean().default(false),
      raise: z.boolean().default(false),
      "approved-by": codeSmellsListSchema.shape.approvedBy.optional(),
    }),
    positionals: z.array(folderPathSchema).max(1),
  })
  .refine(({ values }) => values.today || (!values.raise && values["approved-by"] === undefined))
  .refine(({ values }) => !values.raise || values["approved-by"] !== undefined)
  .transform(({ values, positionals }) => ({
    today: values.today,
    raise: values.raise,
    approvedBy: values["approved-by"] ?? null,
    root: positionals[0] ?? folderPathSchema.parse("."),
  }));
type Asked = z.output<typeof askedSchema>;

const askedOf = (argv: readonly unknown[]): Asked | null => {
  const { values, positionals } = parseArgs({
    args: z.array(z.string()).parse(argv),
    options: {
      today: { type: "boolean" },
      raise: { type: "boolean" },
      "approved-by": { type: "string" },
    },
    allowPositionals: true,
    strict: false,
  });
  const known = Object.keys(values).every((name) =>
    ["today", "raise", "approved-by"].includes(name),
  );
  return known ? (askedSchema.safeParse({ values, positionals }).data ?? null) : null;
};

/** The list as it was, each of `lines` saying why; what was counted is so all the same. */
const refused = (sites: readonly SmellSite[], lines: readonly ShownWords[]): CheckReport =>
  failing(lines, smellCounts(sites));

/** The list written at today's counts, or each row that would have to rise. */
const broughtToday = (
  { raise, approvedBy, root }: Asked,
  sites: readonly SmellSite[],
  list: CodeSmellsList | null,
  writeList: SmellsPorts["writeList"],
): CheckReport => {
  if (list !== null && approvedBy !== null && !raise) return unable([USAGE]);
  const { lowered, wouldRise } = listToday(sites, list);
  const next = approvedBy === null ? lowered : listRaised(sites, list, approvedBy);
  if (next === null)
    return refused(
      sites,
      [
        ...wouldRise.map(
          (row) => `✗ ${row.package} ${row.part}: ${row.smell} would rise to ${String(row.most)}`,
        ),
        list === null
          ? `✗ ${LIST_FILE} isn't there: --today --approved-by "<words>" makes it`
          : `✗ ${LIST_FILE} is as it was: a row rises only by --raise --approved-by "<words>"`,
      ].map((line) => shownWords(line)),
    );
  writeList(root, fileTextSchema.parse(`${JSON.stringify(next, null, 2)}\n`));
  return passing(
    shownWords(`${LIST_FILE}: ${String(next.rows.length)} rows, at today's counts`),
    smellCounts(sites),
  );
};

export const codeSmellsRun = (
  argv: readonly unknown[],
  { portsAt, lintAt, writeList }: SmellsPorts,
): CheckReport => {
  const asked = askedOf(argv);
  if (asked === null) return unable([USAGE]);
  const { readText, listPaths } = portsAt(asked.root);
  const paths = listPaths();
  if (paths === null) return unable([shownWords("✗ git couldn't list the root's files")]);
  const none = readText(LIST_FILE) === null;
  const list = readJson(readText, LIST_FILE, codeSmellsListSchema);
  if (list.kind === "unusable" && !(none && asked.today))
    return unable([shownWords(`✗ ${list.why}`)]);
  const files = paths.filter((path) => HELD.test(path));
  const read = sitesIn(lintAt(asked.root, files), files, paths);
  if (read.is !== "read") return unable([...read.lines, shownWords("code-smells ✗: not judged")]);
  if (list.kind === "unusable") return broughtToday(asked, read.sites, null, writeList);
  if (!asked.today) return smellsJudged(read.sites, list.value);
  const twice = listedTwice(list.value);
  return twice.length > 0
    ? refused(read.sites, twice)
    : broughtToday(asked, read.sites, list.value, writeList);
};
