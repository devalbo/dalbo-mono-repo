import {
  type CheckResult,
  checkerNameSchema,
  type ShownWords,
  shownWords,
  shownWordsSchema,
} from "dalbo-brands";
import { type FilePath, filePathSchema } from "dalbo-facts";
import { z } from "zod";
import type { Checker } from "#src/checkers/checkers.ts";
import { partOf } from "#src/codeSmells/rules/smells.ts";
import { packageOf } from "#src/convention/packageOf.ts";
import { approvedInWordsSchema } from "#src/counts/held/listsHeld.contract.ts";
import { approvedBy, manySchema, measuredRows, type Row, row, word } from "./listRows.ts";

/**
 * Each checker's approved list, as its counts are held to it (slice-023h, Design 12). The checker has read its list whole and refused it
 * where it's wrong, so only what the comparing needs is read of it here.
 */

/** A package: its folder, and the name its package.json has. */
export interface PackageKnown {
  readonly folder: FilePath;
  readonly name: ShownWords;
}
export type Count = CheckResult["counts"][number];

/** What a count's new row would have beside its count. */
export type Fields = Readonly<Record<ReturnType<typeof word.parse>, ShownWords>>;

export interface List {
  readonly checker: Checker["checker"];
  readonly file: FilePath;
  readonly rows: z.ZodType<readonly Row[]>;
  /** What the row for a count would be for. */
  readonly rowOf: (count: Count, packages: readonly PackageKnown[]) => ShownWords;
  /** What a new row for a count would say it's for; left out where a row says why too, which only a person can. */
  readonly newRow?: (count: Count, packages: readonly PackageKnown[]) => Fields;
  /** What the list has beside its rows that lets things by too, each a row; left out where it has nothing. */
  readonly beside?: z.ZodType<readonly Row[]>;
  /** Whether a repo may be without it, and allows nothing then. */
  readonly mayBeGone?: true;
}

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
  more: Omit<List, "checker" | "file">,
): List => ({
  checker: checkerNameSchema.parse(checker),
  file: filePathSchema.parse(file),
  ...more,
});
/** A list's rows, each as what's read of it here. */
const rowsAs = <Shape extends z.ZodType>(
  shape: Shape,
  read: (one: z.output<Shape>) => Row,
): List["rows"] =>
  z.looseObject({ rows: z.array(shape) }).transform(({ rows }) => rows.map((one) => read(one)));

/** A list of files, each with the most it may have, and those let have some for good beside them. */
const FILES: Parameters<typeof list>[2] = {
  rows: rowsAs(z.looseObject({ file: word, most: manySchema, approvedBy }), (one) =>
    row(shownWords(one.file), one.most, one.approvedBy),
  ),
  rowOf: (count) => shownWords(count.in),
  newRow: (count) => ({ file: shownWords(count.in) }),
  beside: z
    .looseObject({ forGood: z.array(z.looseObject({ file: word, approvedBy })).default([]) })
    .transform(({ forGood }) =>
      forGood.map((one) => row(shownWords(`forGood: ${one.file}`), null, one.approvedBy)),
    ),
};

/** One part of dalbo, and another that it uses, as subject-uses counts them (slice-049c). */
const pairSchema = z.tuple([shownWordsSchema, shownWordsSchema]);

/** Each checker that has a list, by its name. */
export const LISTS: readonly List[] = [
  list("naked-types", "naked-types.approved.json", FILES),
  list("starts-git", "starts-git.approved.json", FILES),
  list("subject-uses", "subject-uses.approved.json", {
    rows: rowsAs(
      z.looseObject({ subject: word, uses: word, most: manySchema, approvedBy }),
      (one) => row(shownWords(`${one.subject} uses ${one.uses}`), one.most, one.approvedBy),
    ),
    rowOf: (count) => shownWords(count.of),
    newRow: (count) => {
      const [subject, uses] = pairSchema.parse(count.of.split(" uses "));
      return { subject, uses };
    },
  }),
  list("code-smells", "code-smells.approved.json", {
    rows: rowsAs(
      z.looseObject({ package: word, part: word, smell: word, most: manySchema, approvedBy }),
      (one) =>
        row(shownWords(`${one.package} ${one.part}: ${one.smell}`), one.most, one.approvedBy),
    ),
    rowOf: (count, packages) =>
      shownWords(`${folderOf(count, packages)} ${partOf(count.in)}: ${count.of}`),
    beside: z
      .looseObject({ forLater: z.array(z.looseObject({ smell: word, approvedBy })).default([]) })
      .transform(({ forLater }) =>
        forLater.map((one) => row(shownWords(`forLater: ${one.smell}`), null, one.approvedBy)),
      ),
  }),
  list("lint-counts", "lint-counts.approved.json", {
    rows: rowsAs(
      z.looseObject({ package: word, part: word, rule: word, most: manySchema, approvedBy }),
      (one) => row(shownWords(`${one.package} ${one.part}: ${one.rule}`), one.most, one.approvedBy),
    ),
    rowOf: (count, packages) =>
      shownWords(`${folderOf(count, packages)} ${partOf(count.in)}: ${count.of}`),
    beside: measuredRows,
  }),
  list("folder-sizes", "folder-sizes.approved.json", {
    rows: rowsAs(z.looseObject({ folder: word, most: manySchema, approvedBy }), (one) =>
      row(shownWords(one.folder), one.most, one.approvedBy),
    ),
    rowOf: (count) => shownWords(count.in),
    newRow: (count) => ({ folder: shownWords(count.in) }),
  }),
  list("limits-approved", "limits.approved.json", {
    rows: rowsAs(
      z.looseObject({ package: word, limit: word, most: manySchema, approvedBy }),
      (one) => row(shownWords(`${one.package}'s ${one.limit}`), one.most, one.approvedBy),
    ),
    newRow: (count, packages) => ({
      package: shownWords(nameOf(folderOf(count, packages), packages)),
      limit: shownWords(count.of),
    }),
    rowOf: (count, packages) =>
      shownWords(`${nameOf(folderOf(count, packages), packages)}'s ${count.of}`),
  }),
  list("switched-off-checks", "switched-off-checks.approved.json", {
    rows: rowsAs(
      z.looseObject({
        file: word,
        kind: word,
        rule: word.optional(),
        comment: word.optional(),
        hides: word.optional(),
        tool: word.optional(),
        most: manySchema,
        approvedBy,
      }),
      ({ file, kind, rule, comment, hides, tool, most, approvedBy: by }) =>
        row(
          shownWords(
            `${file}: ${[kind, rule, comment, hides, tool].filter((said) => said !== undefined).join(" ")}`,
          ),
          most,
          by,
        ),
    ),
    rowOf: (count) => shownWords(`${count.in}: ${count.of}`),
  }),
  list("coverage-exclusions-approved", "coverage-exclusions.approved.json", {
    rows: rowsAs(z.looseObject({ package: word, file: word, approvedBy }), (one) =>
      row(shownWords(`${one.package}'s ${one.file}`), null, one.approvedBy),
    ),
    rowOf: (count, packages) => {
      const folder = folderOf(count, packages);
      return shownWords(`${nameOf(folder, packages)}'s ${count.in.slice(folder.length + 1)}`);
    },
    mayBeGone: true,
  }),
  list("config-by-convention", "config-conventions.approved.json", {
    rows: rowsAs(
      z.discriminatedUnion("kind", [
        z.looseObject({ kind: z.literal("tsconfig"), folder: word, part: word, approvedBy }),
        z.looseObject({ kind: z.literal("task"), folder: word, task: word, approvedBy }),
      ]),
      (one) =>
        row(
          shownWords(
            one.kind === "task"
              ? `${one.folder}: task/${one.task}`
              : `${one.folder}: tsconfig/${one.part}`,
          ),
          null,
          one.approvedBy,
        ),
    ),
    rowOf: (count) => shownWords(`${count.in}: ${count.of}`),
    mayBeGone: true,
  }),
  list("secrets-scan", "secrets-scan-allowed.approved.json", {
    rows: z
      .array(z.looseObject({ file: word, sha256: word, approved: approvedInWordsSchema }))
      .transform((rows) =>
        rows.map((one) => ({
          ...row(shownWords(one.file), null, one.approved),
          heldAs: shownWords(`${one.file} ${one.sha256}`),
        })),
      ),
    rowOf: (count) => shownWords(count.in),
  }),
];
