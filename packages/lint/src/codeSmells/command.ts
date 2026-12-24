/** From bfg-mono-repo's tooling/scripts/src/ratchets/codeSmells/command.ts at 7ce6e0de0. */
import { parseArgs } from "node:util";
import { shownWords } from "dalbo-brands";
import type { ShownWords } from "dalbo-brands";
import { fileTextSchema, folderPathSchema, readJson } from "dalbo-limits";
import type { FileText, FolderPath, PortsAt, RepoPath } from "dalbo-limits";
import { z } from "zod";
import { LIST_FILE, listedTwice, listRaised, listToday, smellsJudged } from "./check.ts";
import { codeSmellsListSchema } from "./codeSmells.contract.ts";
import type { CodeSmellsList, SmellSite } from "./codeSmells.contract.ts";
import { sitesIn } from "./counts.ts";
import type { LintOutput } from "./counts.ts";

/**
 * code-smells, `node packages/lint/bin/codeSmells.ts` (slice-023a): oxlint with the plugin's rules alone over every
 * package's TypeScript and the root's, each count held to the root's list; or, with `--today`, the list brought down to
 * today's counts, and up only by `--raise` with the words that approve it.
 */

export const USAGE = shownWords(
  'usage: node packages/lint/bin/codeSmells.ts [--today [[--raise] --approved-by "<who, when, in their words>"]] [<root>]',
);

/** What the command says, and its exit: 0 as it should be, 1 not, 2 when oxlint or git couldn't run. */
export interface Answer {
  readonly exit: 0 | 1 | 2;
  readonly lines: readonly ShownWords[];
}

export interface SmellsPorts {
  readonly portsAt: PortsAt;
  /** What oxlint prints of `files` at a root, by the check's own config. */
  readonly lintAt: (root: FolderPath, files: readonly RepoPath[]) => LintOutput;
  readonly writeList: (root: FolderPath, text: FileText) => void;
}

/** A package's TypeScript, its tests' and config files' too, or a file at the root: `naked-types`' files, the archive's not. */
const HELD = /^(?:packages\/.+|[^/]+)\.[cm]?tsx?$/u;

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

const refused = (...lines: readonly unknown[]): Answer => ({
  exit: 1,
  lines: lines.map((line) => shownWords(String(line))),
});

/** The list written at today's counts, or each row that would have to rise. */
const broughtToday = (
  { raise, approvedBy, root }: Asked,
  sites: readonly SmellSite[],
  list: CodeSmellsList | null,
  writeList: SmellsPorts["writeList"],
): Answer => {
  if (list !== null && approvedBy !== null && !raise) return refused(USAGE);
  const { lowered, wouldRise } = listToday(sites, list);
  const next = approvedBy === null ? lowered : listRaised(sites, list, approvedBy);
  if (next === null)
    return refused(
      ...wouldRise.map(
        (row) => `✗ ${row.package} ${row.part}: ${row.smell} would rise to ${String(row.most)}`,
      ),
      list === null
        ? `✗ ${LIST_FILE} isn't there: --today --approved-by "<words>" makes it`
        : `✗ ${LIST_FILE} is as it was: a row rises only by --raise --approved-by "<words>"`,
    );
  writeList(root, fileTextSchema.parse(`${JSON.stringify(next, null, 2)}\n`));
  return {
    exit: 0,
    lines: [shownWords(`${LIST_FILE}: ${String(next.rows.length)} rows, at today's counts`)],
  };
};

export const codeSmellsRun = (
  argv: readonly unknown[],
  { portsAt, lintAt, writeList }: SmellsPorts,
): Answer => {
  const asked = askedOf(argv);
  if (asked === null) return refused(USAGE);
  const { readText, listPaths } = portsAt(asked.root);
  const paths = listPaths();
  if (paths === null)
    return { exit: 2, lines: [shownWords("✗ git couldn't list the root's files")] };
  const none = readText(LIST_FILE) === null;
  const list = readJson(readText, LIST_FILE, codeSmellsListSchema);
  if (list.kind === "unusable" && !(none && asked.today)) return refused(`✗ ${list.why}`);
  const files = paths.filter((path) => HELD.test(path));
  const read = sitesIn(lintAt(asked.root, files), files, paths);
  if (read.is !== "read")
    return {
      exit: read.is === "not-run" ? 2 : 1,
      lines: [...read.lines, shownWords("code-smells ✗: not judged")],
    };
  if (list.kind === "unusable") return broughtToday(asked, read.sites, null, writeList);
  if (!asked.today) {
    const { passed, lines } = smellsJudged(read.sites, list.value);
    return { exit: passed ? 0 : 1, lines };
  }
  const twice = listedTwice(list.value);
  return twice.length > 0
    ? refused(...twice)
    : broughtToday(asked, read.sites, list.value, writeList);
};
