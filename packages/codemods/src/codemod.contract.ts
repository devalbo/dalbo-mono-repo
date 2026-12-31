import { defaultBranded, type Inferred, nonEmptyFreeText } from "dalbo-brands";
import { type FolderPath, type RepoPath, repoPathSchema } from "dalbo-limits";
import type { Answer } from "dalbo-version-control";
import { z } from "zod";

/**
 * slice-064a: `pnpm codemod <name>`, one change made all across the code by a program that reads it as TypeScript. By cl-albo1, 2026-12-28, the second version: the function a run is, and what a refusal is (cl-rv1/867).
 * In `packages/codemods/src/`. What a codemod does to the source is its own; what's here is what it's asked, and what it says back.
 */

/** The codemods there are. slice-064b adds its six here, and a `switch` over this has no `default`. */
export const codemodNameSchema = z.enum([
  "expect-resolves",
  "strict-equal",
  "await-alone",
  "required-parameter",
]);
export type CodemodName = Inferred<typeof codemodNameSchema>;

/** A name the code uses: a function's that's called, or a `const`'s. */
export const codeNameSchema = defaultBranded(
  "CodeName",
  z.string().regex(/^[A-Za-z_$][\w$]*$/u),
).schema();
export type CodeName = Inferred<typeof codeNameSchema>;

/** A line of a file, from 1. */
export const codeLineSchema = defaultBranded("CodeLine", z.int().min(1)).schema();

/** How many places in a file were changed. */
export const placeCountSchema = defaultBranded("PlaceCount", z.int().min(1)).schema();

/** Without `--write`, nothing is saved. */
export const savingSchema = z.enum(["only-says", "writes"]);
export type Saving = Inferred<typeof savingSchema>;

/**
 * How long something may be, and from how many lines it's told of. **Typed as the two with a comma, `--longest-function 50,49`, and both options are always given for `await-alone`** (cl-rv1/874#1): one left out, or with one number, is `asked-wrongly`,
 * and so is either given to another codemod. So no limit of a repo's is in the program, and the report's first line has them as they were typed.
 */
const lengthAskedSchema = z.strictObject({ most: codeLineSchema, tellFrom: codeLineSchema });

const under = z.array(repoPathSchema).min(1);

/** What each is asked. `under` is the folders it may change; the whole workspace is read whatever they are, so a use anywhere is seen. */
export const codemodAskedSchema = z.discriminatedUnion("codemod", [
  z.strictObject({ codemod: z.literal("expect-resolves"), under }),
  z.strictObject({ codemod: z.literal("strict-equal"), under }),
  z.strictObject({
    codemod: z.literal("await-alone"),
    under,
    /** The most lines each may have, and from how many it's told of: it's `await-alone` alone that adds lines. */
    longestFunction: lengthAskedSchema,
    longestFile: lengthAskedSchema,
  }),
  z.strictObject({ codemod: z.literal("required-parameter"), under }),
]);
export type CodemodAsked = Inferred<typeof codemodAskedSchema>;

/** Where a function is defined: a file of the repo's, or a package it's imported from. */
export const definedInSchema = z.discriminatedUnion("is", [
  z.strictObject({ is: z.literal("file"), file: repoPathSchema }),
  z.strictObject({ is: z.literal("package"), package: nonEmptyFreeText("a package's name") }),
]);

/** `codemods.json`, at the root: what's the repo's own, committed with what it changed, so a run can be made again. One not there is as an empty one. */
export const codemodsFileSchema = z.strictObject({
  /** What to call what a function gives, where its own name won't do: `cli` gives `ran`. One row a function. */
  names: z.array(z.strictObject({ called: codeNameSchema, gives: codeNameSchema })),
  /**
   * Functions that only work a value out **and never throw,** so what follows may move before them. A schema's `parse` isn't one: what's awaited would run though it had refused (cl-rv1/870#1). `expect-resolves` and `await-alone` ask it. Known by where each is
   * defined, and never by its name alone, as many files have a `said` of their own. A call that can't be traced to a row isn't pure.
   */
  pure: z.array(
    z.strictObject({
      called: codeNameSchema,
      definedIn: definedInSchema,
      why: nonEmptyFreeText("why it's pure"),
    }),
  ),
});
export type CodemodsFile = Inferred<typeof codemodsFileSchema>;

/** Why one place was left as it was, for a person. Each is a case where the change might not mean the same, or can't be made well. */
export const leftWhySchema = z.discriminatedUnion("why", [
  /**
   * Moved, it would run before something it runs after now, or run when it mightn't have. The same for `expect-resolves` and `await-alone`: after a call that isn't `pure`, a field that's read or a
   * `let`; after another `await` of the statement that itself stays; and past a `?.`, a `&&`, `||` or `??`, a choice, an `else if`'s question or a loop's (cl-rv1/870#4).
   */
  z.strictObject({ why: z.literal("order"), before: nonEmptyFreeText("what it would run before") }),
  /** `await-alone`: the name it would have is taken, or there's none. Never `awaited…`, and never a number. */
  z.strictObject({ why: z.literal("no-name"), called: codeNameSchema.nullable() }),
  /** `expect-resolves`: what's awaited isn't a promise, or mightn't be, by its type, so `.resolves` could fail. */
  z.strictObject({ why: z.literal("not-always-a-promise") }),
  /** `strict-equal`: after `.not`, where strict is easier to pass, and no run would show it. */
  z.strictObject({ why: z.literal("negated") }),
  /** `required-parameter`: a call that can't all be seen, or a default that means something else elsewhere. */
  z.strictObject({ why: z.literal("not-every-call"), because: nonEmptyFreeText("why not") }),
  /** `required-parameter`: a call that needs the value is in a file `under` hasn't. */
  z.strictObject({ why: z.literal("call-outside"), file: repoPathSchema }),
]);

export const leftSchema = z.strictObject({
  file: repoPathSchema,
  line: codeLineSchema,
  left: leftWhySchema,
});
export type Left = Inferred<typeof leftSchema>;

/** A name `await-alone` gave, or would, by the function it's for: seen before it's written, since a poor one passes every check. */
export const nameChosenSchema = z.strictObject({
  called: codeNameSchema.nullable(),
  given: codeNameSchema,
  times: placeCountSchema,
});

/** What would be at `tellFrom` or more once changed: split first, in a commit before. */
export const grownSchema = z.strictObject({
  file: repoPathSchema,
  /** The function's first line; null for the whole file. */
  functionAt: codeLineSchema.nullable(),
  lines: codeLineSchema,
});

/** What a run did, or would do. `changed` and `left` together are every place it found. */
export const codemodReportSchema = z.strictObject({
  asked: codemodAskedSchema,
  saving: savingSchema,
  /** Each file changed, and in how many places. */
  changed: z.array(z.strictObject({ file: repoPathSchema, places: placeCountSchema })),
  left: z.array(leftSchema),
  /** Both empty but for `await-alone`. */
  names: z.array(nameChosenSchema),
  grown: z.array(grownSchema),
});
export type CodemodReport = Inferred<typeof codemodReportSchema>;

/** Why it was refused: nothing was saved. Never thrown, since each is something the person at the keyboard can put right. */
export const codemodRefusedSchema = z.discriminatedUnion("refused", [
  /** An argument, or `codemods.json`, that isn't as its schema has it. */
  z.strictObject({
    refused: z.literal("asked-wrongly"),
    because: nonEmptyFreeText("what couldn't be read"),
  }),
  z.strictObject({ refused: z.literal("no-source"), under: repoPathSchema }),
  /** With `--write`: files it would change that have changes not committed, or that git doesn't know. All of them. */
  z.strictObject({ refused: z.literal("not-committed"), files: z.array(repoPathSchema).min(1) }),
  /** What version control couldn't say, in its own words: nothing's gone on with as if it had (slice-057o). */
  z.strictObject({
    refused: z.literal("cant-ask"),
    said: nonEmptyFreeText("version control's own words"),
  }),
  /** Syntax `ts-morph` can't read. */
  z.strictObject({ refused: z.literal("unreadable"), files: z.array(repoPathSchema).min(1) }),
]);
export type CodemodRefused = Inferred<typeof codemodRefusedSchema>;

/** What a run is given of the world. The workspace's files and `codemods.json` it reads for itself, under `root`. */
export interface CodemodAround {
  readonly root: FolderPath;
  /** Those of `files` with changes not committed, and those git doesn't know. Asked only for `writes`, once, of every file it would change, before the first is saved. */
  readonly notCommitted: (files: readonly RepoPath[]) => Promise<Answer<readonly RepoPath[]>>;
  /** The repo's formatter, over what was saved. Asked only for `writes`, once, after the last, and not where nothing changed. */
  readonly format: (files: readonly RepoPath[]) => Promise<void>;
}

/** One run, in `src/run/runCodemod.ts`: what the program calls, and the tests. */
export type RunCodemod = (
  asked: CodemodAsked,
  saving: Saving,
  around: CodemodAround,
) => Promise<CodemodReport | CodemodRefused>;

/** 0 for a report, whatever it left. 2 for a refusal, as every checker has it for "couldn't". Never 1. */
export const codemodExitSchema = z.literal([0, 2]);
