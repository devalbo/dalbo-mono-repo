import {
  type CheckResult,
  checkerNameSchema,
  counted,
  defaultBranded,
  type Inferred,
  type ShownWords,
  shownWords,
} from "dalbo-brands";
import { type FilePath, filePathSchema } from "dalbo-facts";
import { z } from "zod";
import type { Checker } from "#src/checkers/checkers.ts";
import { partOf } from "#src/codeSmells/rules/smells.ts";
import { packageOf } from "#src/convention/packageOf.ts";

/**
 * Each checker's approved list, as its counts are held to it (slice-023h, Design 12). The checker has read its list whole and refused it
 * where it's wrong, so only what the comparing needs is read of it here.
 */

const manySchema = counted("how many a row lets by", z.number().int().positive());
/** A row, by what it's for; null where it lets by a thing, and says no count. */
export interface Row {
  readonly name: ShownWords;
  readonly says: Inferred<typeof manySchema> | null;
}
const row = (name: ShownWords, says: Row["says"]): Row => ({ name, says });

/** A package: its folder, and the name its package.json has. */
export interface PackageKnown {
  readonly folder: FilePath;
  readonly name: ShownWords;
}
export type Count = CheckResult["counts"][number];

interface List {
  readonly checker: Checker["checker"];
  readonly file: FilePath;
  readonly rows: z.ZodType<readonly Row[]>;
  /** What the row for a count would be for. */
  readonly rowOf: (count: Count, packages: readonly PackageKnown[]) => ShownWords;
}

const word = defaultBranded("ListWord", z.string()).schema();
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
  { rows, rowOf }: Pick<List, "rows" | "rowOf">,
): List => ({
  checker: checkerNameSchema.parse(checker),
  file: filePathSchema.parse(file),
  rows,
  rowOf,
});
const approved = <Shape extends z.ZodType>(one: Shape) => z.looseObject({ approved: z.array(one) });

/** Each checker that has a list, by its name. */
export const LISTS: readonly List[] = [
  list("naked-types", "naked-types.approved.json", {
    rows: z
      .looseObject({ files: z.record(word, manySchema) })
      .transform(({ files }) =>
        Object.entries(files).map(([file, says]) => row(shownWords(file), says)),
      ),
    rowOf: (count) => shownWords(count.in),
  }),
  list("part-rules", "part-rules.approved.json", {
    rows: z
      .looseObject({ files: z.record(word, z.array(word)) })
      .transform(({ files }) =>
        Object.entries(files).flatMap(([file, packages]) =>
          packages.map((uses) => row(shownWords(`${file}: ${uses}`), manySchema.parse(1))),
        ),
      ),
    rowOf: (count) => shownWords(`${count.in}: ${count.of}`),
  }),
  list("code-smells", "code-smells.approved.json", {
    rows: z
      .looseObject({
        rows: z.array(z.looseObject({ package: word, part: word, smell: word, most: manySchema })),
      })
      .transform(({ rows }) =>
        rows.map((one) => row(shownWords(`${one.package} ${one.part}: ${one.smell}`), one.most)),
      ),
    rowOf: (count, packages) =>
      shownWords(`${folderOf(count, packages)} ${partOf(count.in)}: ${count.of}`),
  }),
  list("lint-counts", "lint-counts.approved.json", {
    rows: z
      .looseObject({
        rows: z.array(z.looseObject({ package: word, part: word, rule: word, most: manySchema })),
      })
      .transform(({ rows }) =>
        rows.map((one) => row(shownWords(`${one.package} ${one.part}: ${one.rule}`), one.most)),
      ),
    rowOf: (count, packages) =>
      shownWords(`${folderOf(count, packages)} ${partOf(count.in)}: ${count.of}`),
  }),
  list("folder-sizes", "folder-sizes.approved.json", {
    rows: z
      .looseObject({ oversized: z.array(z.looseObject({ folder: word, entries: manySchema })) })
      .transform(({ oversized }) =>
        oversized.map((one) => row(shownWords(one.folder), one.entries)),
      ),
    rowOf: (count) => shownWords(count.in),
  }),
  list("limits-approved", "limits.approved.json", {
    rows: approved(z.looseObject({ package: word, limit: word, most: manySchema })).transform(
      (read) =>
        read.approved.map((one) => row(shownWords(`${one.package}'s ${one.limit}`), one.most)),
    ),
    rowOf: (count, packages) =>
      shownWords(`${nameOf(folderOf(count, packages), packages)}'s ${count.of}`),
  }),
  list("switched-off-checks", "switched-off-checks.approved.json", {
    rows: approved(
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
    rowOf: (count) => shownWords(`${count.in}: ${count.of}`),
  }),
  list("coverage-exclusions-approved", "coverage-exclusions.approved.json", {
    rows: approved(z.looseObject({ package: word, file: word })).transform((read) =>
      read.approved.map((one) => row(shownWords(`${one.package}'s ${one.file}`), null)),
    ),
    rowOf: (count, packages) => {
      const folder = folderOf(count, packages);
      return shownWords(`${nameOf(folder, packages)}'s ${count.in.slice(folder.length + 1)}`);
    },
  }),
  list("config-by-convention", "config-conventions.approved.json", {
    rows: z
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
    rowOf: (count) => shownWords(`${count.in}: ${count.of}`),
  }),
  list("secrets-scan", "secrets-scan-allowed.approved.json", {
    rows: z
      .array(z.looseObject({ file: word }))
      .transform((rows) => rows.map((one) => row(shownWords(one.file), null))),
    rowOf: (count) => shownWords(count.in),
  }),
];
