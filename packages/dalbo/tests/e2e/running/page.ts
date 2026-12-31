import { readFileSync } from "node:fs";
import { join } from "node:path";
import { defaultBranded, freeText, type Inferred } from "dalbo-brands";
import { type FileText, fileTextSchema } from "dalbo-facts";
import { z } from "zod";

/** The page a person installs dalbo by (slice-078): its blocks to copy, each under the heading it's in. */

const PAGE = join(import.meta.dirname, "..", "..", "..", "INSTALLING.md");
export const pageText = (): FileText => fileTextSchema.parse(readFileSync(PAGE, "utf8"));

export const headingSchema = defaultBranded("PageHeading", z.string().min(1)).schema();
export type Heading = Inferred<typeof headingSchema>;
/** What's to be copied, with no line end after it, as a doc string has none. */
export const copiedSchema = freeText("lines to copy from a page");
export type Copied = Inferred<typeof copiedSchema>;

/** `yaml` is added to a file, and `sh` is run. */
const languageSchema = z.enum(["yaml", "sh"]);
export interface Block {
  readonly under: Heading;
  readonly language: Inferred<typeof languageSchema>;
  readonly lines: Copied;
}

const SECTION = /^## (?<under>.+)\n(?<body>(?:(?!## ).*\n?)*)/gmu;
const BLOCK = /^```(?<language>\w+)\n(?<lines>(?:(?!```).*\n)*)```$/gmu;
const sectionSchema = z.object({ under: headingSchema, body: fileTextSchema });
const blockSchema = z.object({
  language: languageSchema,
  lines: copiedSchema.transform((lines) => copiedSchema.parse(lines.trimEnd())),
});

/** Every block of a page, in its order. A block in a language nobody knows what to do with is refused. */
export const blocksIn = (page: FileText): readonly Block[] =>
  [...page.matchAll(SECTION)]
    .map(({ groups }) => sectionSchema.parse(groups))
    .flatMap(({ under, body }) =>
      [...body.matchAll(BLOCK)].map(({ groups }) => ({ under, ...blockSchema.parse(groups) })),
    );
