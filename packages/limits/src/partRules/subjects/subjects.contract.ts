import { counted, type Inferred } from "dalbo-brands";
import { z } from "zod";
import { type RepoPath, repoPathSchema } from "#src/report.ts";

/**
 * How much the parts of dalbo use each other: counted, and only ever less. By cl-albo1, 2026-12-30. In `packages/limits/src/partRules/`, beside `parts.contract.ts`, which says which packages a folder may use, and is as it was.
 */

/** dalbo's parts by subject, as devalbo chose (ask 298). `ground` and `words` are under every other, and `program` is over them all. */
export const subjectSchema = z.enum([
  "program",
  "messages",
  "slices",
  "runs",
  "stores",
  "workspace",
  "ground",
  "words",
]);
export type Subject = Inferred<typeof subjectSchema>;

const UNDER: readonly Subject[] = ["ground", "words"];

/**
 * What each may use, itself apart. **No subject may use another:** what two of them need is the ground's, or is handed to them by the program. `words` uses none, so that the ground may use it.
 * This is what devalbo approves, with `PROGRAMS`. Which other file is whose isn't: that's `HOLDS`, beside it, and a reviewer's yes.
 */
export const MAY_USE: Readonly<Record<Subject, readonly Subject[]>> = {
  program: ["messages", "slices", "runs", "stores", "workspace", ...UNDER],
  messages: UNDER,
  slices: UNDER,
  runs: UNDER,
  stores: UNDER,
  workspace: UNDER,
  ground: ["words"],
  words: [],
};

/**
 * What's the program's. **Here, and not in `HOLDS`, since the program may use everything, so what's named its own is never counted:** a new one is devalbo's to approve (cl-vk7/985). One that's gone comes off with no asking.
 */
export const PROGRAMS: readonly RepoPath[] = z
  .array(repoPathSchema)
  .parse([
    "packages/dalbo/bin",
    "packages/dalbo/src/adapters/facts.ts",
    "packages/dalbo/src/adapters/node.ts",
    "packages/dalbo/src/catalog/catalog.ts",
    "packages/dalbo/src/catalog/commands",
    "packages/dalbo/src/catalog/sliksOptions.ts",
    "packages/dalbo/src/catalog/usagePage.ts",
    "packages/dalbo/src/cli/commands.ts",
    "packages/dalbo/src/cli/factsCli.ts",
    "packages/dalbo/src/cli/initCli.ts",
    "packages/dalbo/src/cli/migrateCli.ts",
    "packages/dalbo/src/cli/relayCli.ts",
    "packages/dalbo/src/cli/renderSlices.ts",
    "packages/dalbo/src/cli/runsCli.ts",
    "packages/dalbo/src/cli/slicePrint.ts",
    "packages/dalbo/src/pages/kinds.ts",
    "packages/dalbo/src/pages/renderCli.ts",
    "packages/dalbo/src/pages/views/viewCli.ts",
  ]);

/** A file, or a folder with all that's in it, and whose it is, but the program's. The longest path that holds a file is its own, `PROGRAMS`' among them. */
export const holdsSchema = z
  .array(z.strictObject({ path: repoPathSchema, subject: subjectSchema.exclude(["program"]) }))
  .min(1)
  .refine((rows) => new Set(rows.map(({ path }) => path)).size === rows.length, {
    error: "a path is there once",
  });
export type Holds = Inferred<typeof holdsSchema>;

/**
 * One file of dalbo's source that imports another it may not: an import for types alone too, one with no names, a re-export and `import()`, since a package needs each as much. Tests aren't looked at, nor `shared-test/`: they go with what they test.
 * **What's counted is the files used, once a pair,** and not who imports them: that's what has to move, or to be handed over, and a file that imports one and is split in two is no more tangled (cl-rv1/1131#4).
 */
export const usedAcrossSchema = z
  .strictObject({
    file: repoPathSchema,
    line: counted("a line's number", z.int().positive()),
    uses: repoPathSchema,
    from: subjectSchema,
    to: subjectSchema,
  })
  .refine(({ from, to }) => from !== to && !MAY_USE[from].includes(to), {
    error: "it's one that may not be used",
  });
export type UsedAcross = Inferred<typeof usedAcrossSchema>;

const manySchema = counted("files of one part that another uses and may not", z.int().positive());

/** A row of `subject-uses.approved.json`, at the root, its `approvedBy` as every list's. In byte order by `subject`, then `uses`. A pair that comes to none has no row. */
export const rowSchema = z
  .strictObject({ subject: subjectSchema, uses: subjectSchema, most: manySchema })
  .refine(({ subject, uses }) => subject !== uses && !MAY_USE[subject].includes(uses), {
    error: "a pair that may be used has no row",
  });
export type SubjectRow = Inferred<typeof rowSchema>;

/** What was found. `nobodys` is every file of dalbo's `src/` and `bin/` that neither `HOLDS` nor `PROGRAMS` has a path for, and `gone` each path there that holds no file. `passedOn` is each re-export of what may not be used: whoever takes it from there would be counted as using the wrong part. **Any of the three fails, and is said by name;** none has a row. **One in `nobodys` or `passedOn` ends the check 2, with no counts,** since a use is then left out of them, and `pnpm lists:today` would lower a row by it; one in `gone` leaves none out, and ends it 1 (cl-albo1/2583). */
export interface SubjectsLookedAt {
  readonly found: readonly UsedAcross[];
  readonly nobodys: readonly RepoPath[];
  readonly gone: readonly RepoPath[];
  readonly passedOn: readonly UsedAcross[];
}

/**
 * The check, `subject-uses`. It fails where a pair is over its row or under it, as `code-smells` does, and says each import of a pair that's over, by file and line. Under, it says `pnpm lists:today`.
 * Its counts are given as every checker's are, by the file used and the pair, so `counts:keep` keeps them and `counts:trend` shows them.
 */
export type SubjectsJudged = (
  looked: SubjectsLookedAt,
  rows: readonly SubjectRow[],
) => { readonly over: readonly UsedAcross[]; readonly under: readonly SubjectRow[] };
