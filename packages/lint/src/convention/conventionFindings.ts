/** From bfg-mono-repo's tooling/scripts/src/packages/conventionFindings.ts at 7ce6e0de0. */
import { defaultBranded, type Inferred, type ShownWords } from "dalbo-brands";
import type { FilePath } from "dalbo-facts";
import { z } from "zod";
import type { TaskDifference } from "./conventions.contract.ts";

/** What config-by-convention finds (slice-023f): a package set up otherwise than the rest, and how, in words. */

/** What of a tsconfig a finding is about: a compiler option by its name, or `extends`, or `include`. */
export const tsconfigPartSchema = defaultBranded("TsconfigPart", z.string().min(1)).schema();
export type TsconfigPart = Inferred<typeof tsconfigPartSchema>;

interface Said {
  readonly folder: FilePath;
  readonly words: ShownWords;
}

/** The first two may have a row that approves them. Tests nothing runs may not, nor a folder's name: each is put right. */
export type ConventionFinding =
  | (Said & { readonly kind: "tsconfig"; readonly part: TsconfigPart })
  | (Said & { readonly kind: "task"; readonly differs: TaskDifference })
  | (Said & { readonly kind: "tests" })
  | (Said & { readonly kind: "names" });

/** What was found, or the lines saying why a part couldn't be read. */
export interface Found {
  readonly findings: readonly ConventionFinding[];
  readonly unreadable: readonly ShownWords[];
}
