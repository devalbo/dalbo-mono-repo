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
import { approvalSchema, approvedInWordsSchema, type RowRead } from "./held/listsHeld.contract.ts";

/**
 * Each checker's approved list, as its counts are held to it (slice-023h, Design 12). The checker has read its list whole and refused it
 * where it's wrong, so only what the comparing needs is read of it here.
 */

const manySchema = counted("how many a row lets by", z.number().int().positive());
/** A row, by what it's for; null where it lets by a thing, and says no count. */
export interface Row {
  readonly name: ShownWords;
  readonly says: Inferred<typeof manySchema> | null;
  /** The approval on the row itself, for lists-held (slice-047d). */
  readonly approvedBy: RowRead["approvedBy"];
  /** What lists-held knows it by, where its name isn't one row's alone. */
  readonly heldAs?: ShownWords;
}
const row = (name: ShownWords, says: Row["says"], approvedBy: Row["approvedBy"]): Row => ({
  name,
  says,
  approvedBy,
});

/** A package: its folder, and the name its package.json has. */
export interface PackageKnown {
  readonly folder: FilePath;
  readonly name: ShownWords;
}
export type Count = CheckResult["counts"][number];

export interface List {
  readonly checker: Checker["checker"];
  readonly file: FilePath;
  readonly rows: z.ZodType<readonly Row[]>;
  /** What the row for a count would be for. */
  readonly rowOf: (count: Count, packages: readonly PackageKnown[]) => ShownWords;
  /** What the list has beside its rows that lets things by too, each a row; left out where it has nothing. */
  readonly beside?: z.ZodType<readonly Row[]>;
  /** Whether a repo may be without it, and allows nothing then. */
  readonly mayBeGone?: true;
}

const word = defaultBranded("ListWord", z.string()).schema();
/** An approval in its parts; a sentence, as the lists had them before slice-047d, is nobody's in particular. */
const approvedBy = z
  .union([approvalSchema, word.transform(() => null)])
  .nullable()
  .default(null);
/** Said in one way whatever order its parts are written in, so moving one is no change. */
const inOneOrder = (value: z.core.util.JSONType): ShownWords =>
  shownWords(
    JSON.stringify(value, (_key, held: z.core.util.JSONType) =>
      held !== null && typeof held === "object" && !Array.isArray(held)
        ? Object.fromEntries(Object.entries(held).toSorted(([a], [b]) => (a < b ? -1 : 1)))
        : held,
    ),
  );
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
const approved = <Shape extends z.ZodType>(one: Shape) => z.looseObject({ approved: z.array(one) });

/**
 * How lint-counts is measured: each rule with finds for later, by its name and the options that let them by, so letting more by is a new one;
 * and all the rest as one, its text the name.
 */
const measuredRows = z
  .looseObject({
    measuredApprovedBy: approvedBy,
    measured: z
      .looseObject({
        forLater: z
          .array(z.looseObject({ rule: word, letBy: z.json().default(null), approvedBy }))
          .default([]),
      })
      .catchall(z.json()),
  })
  .transform(({ measured: { forLater, ...measured }, measuredApprovedBy }) => [
    ...forLater.map((one) =>
      row(shownWords(`forLater: ${one.rule} ${inOneOrder(one.letBy)}`), null, one.approvedBy),
    ),
    row(shownWords(`measured: ${inOneOrder(measured)}`), null, measuredApprovedBy),
  ]);

/** Each checker that has a list, by its name. */
export const LISTS: readonly List[] = [
  list("naked-types", "naked-types.approved.json", {
    rows: z
      .looseObject({ files: z.record(word, manySchema) })
      .transform(({ files }) =>
        Object.entries(files).map(([file, says]) => row(shownWords(file), says, null)),
      ),
    rowOf: (count) => shownWords(count.in),
    beside: z
      .looseObject({ forGood: z.record(word, word).default({}) })
      .transform(({ forGood }) =>
        Object.keys(forGood).map((file) => row(shownWords(`forGood: ${file}`), null, null)),
      ),
  }),
  list("part-rules", "part-rules.approved.json", {
    rows: z
      .looseObject({ files: z.record(word, z.array(word)) })
      .transform(({ files }) =>
        Object.entries(files).flatMap(([file, packages]) =>
          packages.map((uses) => row(shownWords(`${file}: ${uses}`), manySchema.parse(1), null)),
        ),
      ),
    rowOf: (count) => shownWords(`${count.in}: ${count.of}`),
  }),
  list("code-smells", "code-smells.approved.json", {
    rows: z
      .looseObject({
        rows: z.array(
          z.looseObject({ package: word, part: word, smell: word, most: manySchema, approvedBy }),
        ),
      })
      .transform(({ rows }) =>
        rows.map((one) =>
          row(shownWords(`${one.package} ${one.part}: ${one.smell}`), one.most, one.approvedBy),
        ),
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
    rows: z
      .looseObject({
        rows: z.array(
          z.looseObject({ package: word, part: word, rule: word, most: manySchema, approvedBy }),
        ),
      })
      .transform(({ rows }) =>
        rows.map((one) =>
          row(shownWords(`${one.package} ${one.part}: ${one.rule}`), one.most, one.approvedBy),
        ),
      ),
    rowOf: (count, packages) =>
      shownWords(`${folderOf(count, packages)} ${partOf(count.in)}: ${count.of}`),
    beside: measuredRows,
  }),
  list("folder-sizes", "folder-sizes.approved.json", {
    rows: z
      .looseObject({
        oversized: z.array(z.looseObject({ folder: word, entries: manySchema, approvedBy })),
      })
      .transform(({ oversized }) =>
        oversized.map((one) => row(shownWords(one.folder), one.entries, one.approvedBy)),
      ),
    rowOf: (count) => shownWords(count.in),
  }),
  list("limits-approved", "limits.approved.json", {
    rows: approved(
      z.looseObject({ package: word, limit: word, most: manySchema, approvedBy }),
    ).transform((read) =>
      read.approved.map((one) =>
        row(shownWords(`${one.package}'s ${one.limit}`), one.most, one.approvedBy),
      ),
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
        approvedBy,
      }),
    ).transform((read) =>
      read.approved.map(({ file, kind, rule, comment, hides, tool, count, approvedBy: by }) =>
        row(
          shownWords(
            `${file}: ${[kind, rule, comment, hides, tool].filter((said) => said !== undefined).join(" ")}`,
          ),
          count,
          by,
        ),
      ),
    ),
    rowOf: (count) => shownWords(`${count.in}: ${count.of}`),
  }),
  list("coverage-exclusions-approved", "coverage-exclusions.approved.json", {
    rows: approved(z.looseObject({ package: word, file: word, approvedBy })).transform((read) =>
      read.approved.map((one) =>
        row(shownWords(`${one.package}'s ${one.file}`), null, one.approvedBy),
      ),
    ),
    rowOf: (count, packages) => {
      const folder = folderOf(count, packages);
      return shownWords(`${nameOf(folder, packages)}'s ${count.in.slice(folder.length + 1)}`);
    },
    mayBeGone: true,
  }),
  list("config-by-convention", "config-conventions.approved.json", {
    rows: z
      .looseObject({
        rows: z.array(
          z.discriminatedUnion("kind", [
            z.looseObject({ kind: z.literal("tsconfig"), folder: word, part: word, approvedBy }),
            z.looseObject({ kind: z.literal("task"), folder: word, task: word, approvedBy }),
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
            one.approvedBy,
          ),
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
