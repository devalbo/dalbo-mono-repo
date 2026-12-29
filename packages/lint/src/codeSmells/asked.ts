import { type ShownWords, shownWords } from "dalbo-brands";
import { type FolderPath, folderPathSchema } from "dalbo-limits";
import { z } from "zod";

/** What a check held to a list is given: the root to look at, and nothing else (slice-023a). A list is lowered by `pnpm lists:today` (slice-047d). */

/** How the program of one is run. */
export const usageOf = (
  program: "codeSmells.ts" | "lintRatchet.ts" | "configConventions.ts",
): ShownWords => shownWords(`usage: node packages/lint/bin/${program} [<root>] [--json]`);

/** A program's words, as it was given them. */
export type Argv = readonly ReturnType<ShownWords["trim"]>[];

const rootSchema = z
  .array(folderPathSchema.refine((folder) => !folder.startsWith("-")))
  .max(1)
  .transform(([root]) => root ?? folderPathSchema.parse("."));

/** The root it's asked of; null for anything else. */
export const rootAsked = (argv: Argv): FolderPath | null => rootSchema.safeParse(argv).data ?? null;
