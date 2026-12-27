import {
  type CheckResult,
  checkerNameSchema,
  counted,
  type ShownWords,
  shownWords,
} from "dalbo-brands";
import { type FilePath, filePathSchema, type FileText } from "dalbo-facts";
import { z } from "zod";
import type { Checker } from "#src/checkers/checkers.ts";
import { partOf } from "#src/codeSmells/rules/smells.ts";
import { packageOf } from "#src/convention/packageOf.ts";

/**
 * A result held to its checker's approved list (slice-023h, Design 12): what needs approval adds up to each row, or, where a row has no
 * count, each thing found has a row and each row finds something. The checker has read its list whole and refused it where it's wrong, so
 * only what the comparing needs is read of it here.
 */

const manySchema = counted("how many a row lets by", z.number().int().positive());
/** A row, by what it's for; null where it lets by a thing, and says no count. */
interface Row {
  readonly name: ShownWords;
  readonly says: z.output<typeof manySchema> | null;
}
const row = (name: ShownWords, says: Row["says"]): Row => ({ name, says });

/** A package: its folder, and the name its package.json has. */
export interface PackageKnown {
  readonly folder: FilePath;
  readonly name: ShownWords;
}
type Count = CheckResult["counts"][number];

interface List {
  readonly checker: Checker["checker"];
  readonly file: FilePath;
  readonly rows: z.ZodType<readonly Row[]>;
  /** What the row for a count would be for. */
  readonly rowOf: (count: Count, packages: readonly PackageKnown[]) => ShownWords;
}

const word = z.string();
/** The package a path is in, or is; or the root's. */
const folderOf = (count: Count, packages: readonly PackageKnown[]) =>
  packages.find(({ folder }) => folder === String(count.in))?.folder ??
  packageOf(
    packages.map(({ folder }) => folder),
    filePathSchema.parse(count.in),
  ) ??
  ".";
const nameOf = (folder: ReturnType<typeof folderOf>, packages: readonly PackageKnown[]) =>
  packages.find((one) => one.folder === folder)?.name ?? folder;
const list = (
  checker: z.input<typeof checkerNameSchema>,
  file: z.input<typeof filePathSchema>,
  rows: List["rows"],
  rowOf: List["rowOf"],
): List => ({
  checker: checkerNameSchema.parse(checker),
  file: filePathSchema.parse(file),
  rows,
  rowOf,
});
const approved = <Shape extends z.ZodType>(one: Shape) => z.looseObject({ approved: z.array(one) });

/** Each checker that has a list, by its name. */
const LISTS: readonly List[] = [
  list(
    "naked-types",
    "naked-types.approved.json",
    z
      .looseObject({ files: z.record(word, manySchema) })
      .transform(({ files }) =>
        Object.entries(files).map(([file, says]) => row(shownWords(file), says)),
      ),
    (count) => shownWords(count.in),
  ),
  list(
    "code-smells",
    "code-smells.approved.json",
    z
      .looseObject({
        rows: z.array(z.looseObject({ package: word, part: word, smell: word, most: manySchema })),
      })
      .transform(({ rows }) =>
        rows.map((one) => row(shownWords(`${one.package} ${one.part}: ${one.smell}`), one.most)),
      ),
    (count, packages) =>
      shownWords(`${folderOf(count, packages)} ${partOf(count.in)}: ${count.of}`),
  ),
  list(
    "lint-counts",
    "lint-counts.approved.json",
    z
      .looseObject({
        rows: z.array(z.looseObject({ package: word, part: word, rule: word, most: manySchema })),
      })
      .transform(({ rows }) =>
        rows.map((one) => row(shownWords(`${one.package} ${one.part}: ${one.rule}`), one.most)),
      ),
    (count, packages) =>
      shownWords(`${folderOf(count, packages)} ${partOf(count.in)}: ${count.of}`),
  ),
  list(
    "folder-sizes",
    "folder-sizes.approved.json",
    z
      .looseObject({ oversized: z.array(z.looseObject({ folder: word, entries: manySchema })) })
      .transform(({ oversized }) =>
        oversized.map((one) => row(shownWords(one.folder), one.entries)),
      ),
    (count) => shownWords(count.in),
  ),
  list(
    "limits-approved",
    "limits.approved.json",
    approved(z.looseObject({ package: word, limit: word, most: manySchema })).transform((read) =>
      read.approved.map((one) => row(shownWords(`${one.package}'s ${one.limit}`), one.most)),
    ),
    (count, packages) => shownWords(`${nameOf(folderOf(count, packages), packages)}'s ${count.of}`),
  ),
  list(
    "switched-off-checks",
    "switched-off-checks.approved.json",
    approved(
      z.looseObject({
        file: word,
        kind: word,
        rule: word.optional(),
        comment: word.optional(),
        hides: word.optional(),
        tool: word.optional(),
        count: manySchema,
      }),
    ).transform((read) =>
      read.approved.map(({ file, kind, rule, comment, hides, tool, count }) =>
        row(
          shownWords(
            `${file}: ${[kind, rule, comment, hides, tool].filter((said) => said !== undefined).join(" ")}`,
          ),
          count,
        ),
      ),
    ),
    (count) => shownWords(`${count.in}: ${count.of}`),
  ),
  list(
    "coverage-exclusions-approved",
    "coverage-exclusions.approved.json",
    approved(z.looseObject({ package: word, file: word })).transform((read) =>
      read.approved.map((one) => row(shownWords(`${one.package}'s ${one.file}`), null)),
    ),
    (count, packages) => {
      const folder = folderOf(count, packages);
      return shownWords(`${nameOf(folder, packages)}'s ${count.in.slice(folder.length + 1)}`);
    },
  ),
  list(
    "config-by-convention",
    "config-conventions.approved.json",
    z
      .looseObject({
        rows: z.array(
          z.discriminatedUnion("kind", [
            z.looseObject({ kind: z.literal("tsconfig"), folder: word, part: word }),
            z.looseObject({ kind: z.literal("task"), folder: word, task: word }),
          ]),
        ),
      })
      .transform(({ rows }) =>
        rows.map((one) =>
          row(
            shownWords(
              one.kind === "task"
                ? `${one.folder}: task/${one.task}`
                : `${one.folder}: tsconfig/${one.part}`,
            ),
            null,
          ),
        ),
      ),
    (count) => shownWords(`${count.in}: ${count.of}`),
  ),
  list(
    "secrets-scan",
    "secrets-scan-allowed.approved.json",
    z
      .array(z.looseObject({ file: word }))
      .transform((rows) => rows.map((one) => row(shownWords(one.file), null))),
    (count) => shownWords(count.in),
  ),
];

/** One row's two sides: how many were counted, and what its rows say; the same number, or no fewer than the rows that say none. */
const sidesOf = (found: readonly Count[], rows: readonly Row[]) => {
  const many = found.reduce((sum, count) => sum + count.many, 0);
  const says = rows.reduce((sum, one) => sum + (one.says ?? 1), 0);
  const byThing = rows.some((one) => one.says === null);
  return { many, says, agree: byThing ? many >= says : many === says };
};

const listText = z.string().transform((text) => z.json().parse(JSON.parse(text)));

/** Where a passed result and its checker's list disagree, naming the row and both sides; where it has no list, what needs a row of one. */
export const disagreements = (
  result: Pick<CheckResult, "checker" | "counts">,
  readText: (file: FilePath) => FileText | null,
  packages: readonly PackageKnown[],
): readonly ShownWords[] => {
  const held = LISTS.find(({ checker }) => checker === result.checker);
  if (held === undefined)
    return result.counts
      .filter(({ needsApproval }) => needsApproval)
      .map((count) =>
        shownWords(
          `${count.of} in ${count.in} needs approval, and no list of ${result.checker}'s is known here`,
        ),
      );
  const { file, rows, rowOf } = held;
  const text = readText(file);
  // Two of them may not be there, and allow nothing then.
  const byName = Map.groupBy(
    text === null ? [] : rows.parse(listText.parse(text)),
    ({ name }) => name,
  );
  const counts = Map.groupBy(
    result.counts.filter(({ needsApproval }) => needsApproval),
    (count) => rowOf(count, packages),
  );
  return [...new Set([...counts.keys(), ...byName.keys()])].flatMap((name) => {
    const { many, says, agree } = sidesOf(counts.get(name) ?? [], byName.get(name) ?? []);
    const allowed = says === 0 ? `no row in ${file}` : `${file} has ${String(says)}`;
    return agree ? [] : [shownWords(`${name}: ${String(many)} counted, and ${allowed}`)];
  });
};
