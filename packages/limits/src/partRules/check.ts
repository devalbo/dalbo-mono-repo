import { countsOf, type ShownWords, shownWords } from "dalbo-brands";
import { failing, passing } from "#src/report.ts";
import { againstTable, pairsOf, rowFor } from "./against.ts";
import type { NamedUse, Pair } from "./against.ts";
import type { LookedAt, PackageUse, PartRulesReport, PartTable } from "./parts.contract.ts";

/**
 * part-rules' judging (slice-063, Design 2 and 3): each part of a package uses the packages its row allows, and no list lets another by
 * (slice-062c).
 */

type Untold = Extract<PackageUse, { readonly is: "untold" }>;
type Held = LookedAt["held"];

/** Where the table is, as each refusal says. */
const TABLE_AT = "PART_TABLE, in packages/limits/src/partRules/parts.contract.ts";

const insteadOf = (uses: Pair["uses"], { kept }: PartTable): ShownWords =>
  shownWords(
    kept.find(({ packages }) => packages.includes(uses))?.instead ??
      "what a part may use is decided there",
  );

/** A use the table doesn't allow. */
const lineOf = (use: NamedUse, table: PartTable): ShownWords => {
  const { file, line, uses } = use;
  const at = `✗ ${file}:${String(line)}`;
  const part = String(rowFor(file, table)?.folder);
  return shownWords(
    use.is === "passed-on"
      ? `${at}: exports from ${uses}, so whoever takes it from here would go unseen: ${insteadOf(uses, table)}`
      : `${at}: uses ${uses}, which ${part} may not (${TABLE_AT}): ${insteadOf(uses, table)}`,
  );
};

/** The imports that can't be told: each path that leaves its package, and each worked out but the first in a file that may. */
const untoldLines = (untold: readonly Untold[], table: PartTable): readonly ShownWords[] => {
  const left = new Set(table.mayWorkOut.map(({ file }) => file));
  return untold.flatMap(({ file, line, by }) => {
    if (by === "worked-out" && left.delete(file)) return [];
    return [
      shownWords(
        by === "worked-out"
          ? `✗ ${file}:${String(line)}: an import by a name that's worked out, so what it uses can't be told: write the name out, or give the file its row in mayWorkOut, with why (${TABLE_AT})`
          : `✗ ${file}:${String(line)}: an import by a path that leaves its package: use the package by its name`,
      ),
    ];
  });
};

/** Each row that's no longer so: of the files that may work a name out, and of the table. */
const goneLines = ({ found, held }: LookedAt, table: PartTable): readonly ShownWords[] => {
  const workedOut = found.filter((use) => use.is === "untold" && use.by === "worked-out");
  return [
    ...table.mayWorkOut
      .filter(({ file }) => !workedOut.some((use) => use.file === file))
      .map(
        ({ file }) =>
          `✗ ${file}: works no import's name out now, and mayWorkOut has it: remove its row (${TABLE_AT})`,
      ),
    ...table.parts
      .filter(({ folder }) => !held.some((file) => rowFor(file, table)?.folder === folder))
      .map(({ folder }) => `✗ ${folder}: no file is in this row: remove it (${TABLE_AT})`),
  ].map((line) => shownWords(line));
};

const rowlessLines = (held: Held, table: PartTable): readonly ShownWords[] =>
  held
    .filter((file) => rowFor(file, table) === null)
    .map((file) =>
      shownWords(`✗ ${file}: in no row, so what it may use isn't decided (${TABLE_AT})`),
    );

/** Every refusal, a file in no row first. */
const refusedIn = (looked: LookedAt, against: readonly NamedUse[], table: PartTable) => [
  ...rowlessLines(looked.held, table),
  ...against.map((use) => lineOf(use, table)),
  ...untoldLines(
    looked.found.filter((use) => use.is === "untold"),
    table,
  ),
  ...goneLines(looked, table),
];

export const partRulesReport: PartRulesReport = (looked, table) => {
  const against = againstTable(looked.found, table);
  const lines = refusedIn(looked, against, table);
  const counts = countsOf(
    pairsOf(against).map(({ file, uses }) => ({ of: uses, in: file })),
    false,
  );
  const files = `${String(looked.held.length)} files`;
  const passed = `part-rules ✓: ${files} in ${String(table.parts.length)} parts, each using what its part may`;
  const failed = `part-rules ✗: ${String(lines.length)} refused, of ${files}`;
  return lines.length === 0
    ? passing(shownWords(passed), counts)
    : failing([...lines, shownWords(failed)], counts);
};
