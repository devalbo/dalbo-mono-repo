/** From bfg-mono-repo's tooling/scripts/src/ratchets/codeSmells/check.ts at 7ce6e0de0. */
import { counted, freeText } from "@brute-force-games/brands";
import type { Inferred } from "@brute-force-games/brands";
import { z } from "zod";
import { filePathSchema } from "#src/brands.ts";
import type { CheckReport } from "#src/lintDisables/check.ts";
import type { Diagnostic, Site } from "./counts.ts";
import { partSchema, smellSchema } from "./smells.ts";

/**
 * code-smells' list, tooling/code-smells.approved.json (roadmap slice-221; the user, 2026-11-17:
 * "Today's counts, ratchet", "Gate from the start"): the most of each smell each package's part
 * may hold, a row for each that holds any, set at the day's counts when the check came in. A count
 * past its row, or any where there's no row, fails, naming each site; a count under its row fails
 * too, until the row is lowered to it (or removed, at none), so the list only ratchets down, each
 * owner lowering theirs in the branch that removes the smells ("Owners, over time").
 */

const LIST_FILE = "tooling/code-smells.approved.json";

const rowSchema = z.object({
  package: filePathSchema,
  part: partSchema,
  smell: smellSchema,
  most: counted("the most of a smell a package's part may hold", z.number().int().positive()),
});
type ThresholdRow = Inferred<typeof rowSchema>;

const listSchema = z.object({
  approval: freeText("who approved the list, and when"),
  thresholds: z.array(rowSchema),
});

/** What a count is kept by: a package, its part and a smell. */
type Counted = Pick<Site, "package" | "part" | "smell">;

/** A count, as the list would hold it. */
interface CountRow extends Counted {
  readonly most: number;
}

/** One package's part's count of one smell, against its row. */
interface Tally extends CountRow {
  readonly sites: readonly Site[];
}

const keyOf = ({ package: pkg, part, smell }: Counted): string =>
  `${pkg}\u0000${part}\u0000${smell}`;

const say = ({ package: pkg, part, smell }: Counted): string => `${pkg} ${part}: ${smell}`;

/** Every count the sites or the rows name, each with its sites and its row's most (0 with none). */
const talliesOf = (sites: readonly Site[], rows: readonly ThresholdRow[]): readonly Tally[] => {
  const grouped = Map.groupBy(sites, keyOf);
  const most = new Map(rows.map((row) => [keyOf(row), row.most]));
  const named = new Map<string, Counted>([...rows, ...sites].map((each) => [keyOf(each), each]));
  return [...named]
    .map(([key, { package: pkg, part, smell }]) => ({
      package: pkg,
      part,
      smell,
      sites: grouped.get(key) ?? [],
      most: most.get(key) ?? 0,
    }))
    .toSorted((a, b) => keyOf(a).localeCompare(keyOf(b)));
};

/** What the check says of a count past its row: the count, then each site. */
const pastLines = (tally: Tally): readonly string[] => [
  `✗ ${say(tally)}: ${String(tally.sites.length)}, past the ${String(tally.most)} ${LIST_FILE} allows`,
  ...tally.sites.map(({ file, line }) => `    ${file}:${String(line)}`),
];

/** What the check says of a count under its row. */
const underLine = (tally: Tally): string =>
  tally.sites.length === 0
    ? `✗ ${LIST_FILE} allows ${say(tally)} ${String(tally.most)}, now none: remove its row`
    : `✗ ${LIST_FILE} allows ${say(tally)} ${String(tally.most)}, now ${String(tally.sites.length)}: lower it to ${String(tally.sites.length)}`;

/** The rows naming a count another row names first. */
const repeatedRows = (rows: readonly ThresholdRow[]): readonly ThresholdRow[] =>
  rows.filter((row, at) => rows.findIndex((other) => keyOf(other) === keyOf(row)) !== at);

/** Every count against the list, and each diagnostic not the plugin's, which the run shouldn't give. */
const smellsReport = (
  sites: readonly Site[],
  rows: readonly ThresholdRow[],
  strays: readonly Diagnostic[],
): CheckReport => {
  const tallies = talliesOf(sites, rows);
  const past = tallies.filter(({ sites: each, most }) => each.length > most);
  const under = tallies.filter(({ sites: each, most }) => each.length < most);
  const repeated = repeatedRows(rows);
  const lines = [
    ...past.flatMap((tally) => pastLines(tally)),
    ...under.map((tally) => underLine(tally)),
    ...repeated.map((row) => `✗ ${LIST_FILE} lists ${say(row)} twice`),
    ...strays.map(
      ({ filename, code, message }) => `✗ ${filename}: ${code}, not a smell: ${message}`,
    ),
  ];
  const count = `${String(sites.length)} site${sites.length === 1 ? "" : "s"}`;
  return lines.length === 0
    ? { passed: true, lines: [`code-smells ✓: ${count}, each count within its threshold`] }
    : {
        passed: false,
        lines: [
          ...lines,
          `code-smells ✗: ${String(past.length)} past, ${String(under.length)} under, ${String(repeated.length + strays.length)} other, of ${count}`,
        ],
      };
};

/** The rows the day's sites set: each count of any, at that count. */
const rowsAt = (sites: readonly Site[]): readonly CountRow[] =>
  talliesOf(sites, []).map(({ package: pkg, part, smell, sites: each }) => ({
    package: pkg,
    part,
    smell,
    most: each.length,
  }));

export type { CountRow, ThresholdRow };
export { LIST_FILE, listSchema, rowsAt, smellsReport };
