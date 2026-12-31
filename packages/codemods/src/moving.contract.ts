import { counted, type Inferred, nonEmptyFreeText } from "dalbo-brands";
import { type RepoPath, repoPathSchema } from "dalbo-limits";
import type { Answer } from "dalbo-version-control";
import { z } from "zod";
import {
  type CodemodAround,
  type codemodRefusedSchema,
  codeLineSchema,
  codeNameSchema,
  placeCountSchema,
  type Saving,
  savingSchema,
} from "./codemod.contract.ts";

/**
 * slice-064b: `pnpm codemod move` and `pnpm codemod rename`. By cl-albo1, 2026-12-30, the third version. In `packages/codemods/src/`, beside slice-064a's, whose four are as they were.
 * What each is asked, what it says back, and why it won't.
 */

/** A file, or a folder with all that's in it, and where it goes: its whole new path, in the same package or another that's there. */
export const moveSchema = z
  .strictObject({ from: repoPathSchema, to: repoPathSchema })
  .refine(({ from, to }) => from !== to && !to.startsWith(`${from}/`), {
    error: "it goes somewhere else, and not into itself",
  });
export type Move = Inferred<typeof moveSchema>;

/** **All that moves together is asked in one run,** since files that use each other can't go to another package one by one. */
export const moveAskedSchema = z.strictObject({
  codemod: z.literal("move"),
  moves: z.array(moveSchema).min(1),
});
/**
 * `--name StoreKeeping.opened` is a member of an interface or a type, `of` it; `--name broughtUp` is what the file declares at its top, exported or not. **TypeScript's rename is always asked to keep a key that's written out,**
 * `{ opened: openedFor }` for `{ opened }`, since the other way what's written changes and nothing refuses it. A re-export under the same name takes the new one, and so on outward.
 */
export const renameAskedSchema = z
  .strictObject({
    codemod: z.literal("rename"),
    file: repoPathSchema,
    of: codeNameSchema.nullable(),
    name: codeNameSchema,
    to: codeNameSchema,
    /** `--with-schema-keys`: whoever types it has looked at what's written by that key, and read. */
    withSchemaKeys: z.boolean(),
  })
  .refine(({ name, to }) => name !== to, { error: "it's called that already" });

const placeSchema = z.strictObject({ file: repoPathSchema, line: codeLineSchema });

/**
 * A place that isn't changed, and that a person has to look at. **Those that compile all the same are said first, and in this order.**
 *
 * - `string`: the old name as the code's own string. A stale `Omit<K, "opened">`, `Exclude<keyof K, "opened">` or `"opened" in k` compiles, and means something else.
 * - `key`: the old name as a key of an object with no type written, where what's renamed is an optional member: given on through a variable, its value is lost.
 * - `by-place`: a line of a file that moves which works out a path from where the file is, by `import.meta`.
 * - `own-index`: an import that comes to be of its own package's index, where the file that has the name can't be told: all of it taken, `* as`, or a name the index makes itself. The index gives that file in turn, and a value used as the file loads may not be there yet. **Any other is written as the file that has it, `#src/…`,** and isn't listed (cl-vk7/981).
 *   A file in `tests/` keeps its package's name, as our tests take what the index gives, and no index gives a test. **From its own package's `shared-test`, a file in `tests/` too is given the file, `#shared-test/…`** (cl-rp1/1027, cl-rv1/1127).
 * - `comment`, and `text` for the old name or path in any other file git has, but the archive's and the records'.
 */
export const mentionSchema = placeSchema.extend({
  in: z.enum(["string", "key", "by-place", "own-index", "comment", "text"]),
});

/** A folder or a pattern, in a config or in the source of `limits` or `lint`, that covers a file's old place and not its new one, or the other way: **a rule it leaves, or comes under, and no check says so.** */
export const ruleLeftSchema = placeSchema.extend({
  covers: nonEmptyFreeText("the folder or pattern, as it's written"),
  only: z.enum(["the-old-place", "the-new-place"]),
  moved: repoPathSchema,
});

const changed = z.array(z.strictObject({ file: repoPathSchema, places: placeCountSchema }));

/** What a move did in a package's `package.json` and its entry. Each is a decision somebody reads: a new thing it depends on, a new name it gives. */
export const packageChangedSchema = z.strictObject({
  package: repoPathSchema,
  /** At the version the package it came from has it; `workspace:*` for one of `ours`, which needs its row in `PACKAGE_RULES` and a yes from somebody who isn't the builder. `devDependencies` where its tests alone import it. */
  dependsOn: z.array(
    z.strictObject({
      name: nonEmptyFreeText("a package's name"),
      in: z.enum(["dependencies", "devDependencies"]),
      ours: z.boolean(),
    }),
  ),
  /** Each moved file that's an entry by itself, since the package's `exports` names the place it went to, as `./made`: whoever imports it takes it by that name, and what it has isn't in `gives`. */
  entries: z.array(
    z.strictObject({ entry: nonEmptyFreeText("a name in exports"), file: repoPathSchema }),
  ),
  /** The names an entry gives now, since a file outside uses them: `src/index.ts`, or `shared-test/index.ts` for what's in that folder. By `tests` alone, it's a sign that those tests should move too. */
  gives: z.array(z.strictObject({ name: codeNameSchema, usedBy: z.enum(["code", "tests"]) })),
});

/** A row of a list that's kept by file, given its new path at the same count; or by folder, where a folder's moved whole to a place where there was none. `lists-held` holds it as a new row, so it's devalbo's to approve, or it's taken to none before the move. */
export const rowMovedSchema = z.strictObject({
  list: repoPathSchema,
  file: repoPathSchema,
  to: repoPathSchema,
  most: counted("how many the row lets by", z.number().int().positive()).nullable(),
});

export const movedReportSchema = z.strictObject({
  asked: moveAskedSchema,
  saving: savingSchema,
  /** File by file, a folder's each. */
  moved: z.array(moveSchema).min(1),
  /** Every file with an import rewritten, moved or not. */
  changed,
  packages: z.array(packageChangedSchema),
  rows: z.array(rowMovedSchema),
  rules: z.array(ruleLeftSchema),
  mentions: z.array(mentionSchema),
});
export const renamedReportSchema = z.strictObject({
  asked: renameAskedSchema,
  saving: savingSchema,
  changed: changed.min(1),
  /** Each key of a schema that changed, with `--with-schema-keys`: what's written by it from here on. */
  schemaKeys: z.array(placeSchema),
  mentions: z.array(mentionSchema),
});

/**
 * Another `move` or `rename` was begun with `--write` in this checkout and hasn't ended: `note` is the file that says so. `running` is whether its process is still there. Where it isn't, it was stopped, and what to do is said:
 * git puts back what it changed, what it made is taken away, and then the note.
 */
export const anotherRunningSchema = z.strictObject({
  refused: z.literal("another-is-running"),
  note: repoPathSchema,
  running: z.boolean(),
});
export type AnotherRunning = Inferred<typeof anotherRunningSchema>;

/** Why nothing was done, beside slice-064a's own. **Everything that's in the way is said at once,** in a dry run too: it's the list of what to do first. */
export const movingRefusedSchema = z.discriminatedUnion("refused", [
  anotherRunningSchema,
  /** The file has no such name at its top, or `of` has no such member. */
  z.strictObject({ refused: z.literal("no-such-name"), file: repoPathSchema }),
  /** A file is there already, or two would go to one place. Where git doesn't know it, a run that was stopped may have left it, and that's said: take it away, once git has put the rest back. */
  z.strictObject({
    refused: z.literal("already-there"),
    files: z.array(z.strictObject({ file: repoPathSchema, inGit: z.boolean() })).min(1),
  }),
  /** `to` is in no package: a package is made by hand, first. */
  z.strictObject({ refused: z.literal("no-such-package"), to: repoPathSchema }),
  /** What moves to another package imports what stays behind. */
  z.strictObject({
    refused: z.literal("reaches-back"),
    imports: z.array(placeSchema.extend({ reaches: repoPathSchema })).min(1),
  }),
  /** The new name means something else in a file that would have it, or in an entry that would give it. */
  z.strictObject({ refused: z.literal("name-taken"), places: z.array(placeSchema).min(1) }),
  /** Imported from outside in a way no entry can give it, or from a folder nothing outside may import. */
  z.strictObject({
    refused: z.literal("cant-be-given"),
    places: z
      .array(
        placeSchema.extend({
          why: z.enum(["taken-whole", "by-default", "for-its-effect", "in-tests-or-bin"]),
        }),
      )
      .min(1),
  }),
  /** It's named in its package's `exports`, and would leave the package. Within the package, `exports` follows it. */
  z.strictObject({ refused: z.literal("is-an-entry"), files: z.array(repoPathSchema).min(1) }),
  /** The member is a key of a schema, so what's written with it, or was, has the old name; `--with-schema-keys` goes on. */
  z.strictObject({ refused: z.literal("a-schemas-key"), places: z.array(placeSchema).min(1) }),
]);

export type MovingAsked = Inferred<typeof moveAskedSchema> | Inferred<typeof renameAskedSchema>;
export type MovingReport =
  | Inferred<typeof movedReportSchema>
  | Inferred<typeof renamedReportSchema>;
export type MovingRefused =
  | Inferred<typeof movingRefusedSchema>
  | Inferred<typeof codemodRefusedSchema>;

/**
 * **Each file is named by where it is as the report is read:** with `--write` by where it went, and without it, or refused, by where it still is (cl-rp1/1022).
 * `moved`, and a rule's `moved`, say where each goes either way.
 */

/** What these two are given besides what slice-064a's four are, each asked in a dry run too. `packages/version-control` has both, by these names (cl-rv1/1107, 1109). */
export interface MovingAround extends CodemodAround {
  /** Each file git keeps, and each new one, none that's ignored: where the old name or path is looked for as `text`. One that's gone from the disk is passed over. */
  readonly files: () => Promise<Answer<readonly RepoPath[]>>;
  /** Whether git keeps this one: asked of each file that's in the way, since one it doesn't may be what a stopped run left. */
  readonly keeps: (file: RepoPath) => Promise<Answer<boolean>>;
  /**
   * Runs `run` with nobody else's going on, or says who's in the way. **With `--write` alone, and before any file is read,** since what one read before the other saved would be written over it.
   * The note is made in one step, only where there's none, in a place git ignores, and is taken away however `run` ends. A run that's killed leaves it.
   */
  readonly alone: <R>(run: () => Promise<R>) => Promise<R | AnotherRunning>;
}

/** One run, in `src/run/runMoving.ts`. Every file it would change is looked at, and git asked of them all, before the first is saved. A report ends 0 and a refusal 2, as slice-064a's. */
export type RunMoving = (
  asked: MovingAsked,
  saving: Saving,
  around: MovingAround,
) => Promise<MovingReport | MovingRefused>;
