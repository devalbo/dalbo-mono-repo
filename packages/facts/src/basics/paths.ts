import { defaultBranded, type Inferred } from "dalbo-brands";
import { z } from "zod";

/** Where a file is and what it holds, whatever reads it (slice-031b: every store's, so not the adapters'). */

/** A path on this machine, to a file or a folder. */
export const filePathSchema = defaultBranded("FilePath", z.string().min(1)).schema();
export type FilePath = Inferred<typeof filePathSchema>;

/** What a file holds, as text. */
export const fileTextSchema = defaultBranded("FileText", z.string()).schema();
export type FileText = Inferred<typeof fileTextSchema>;
