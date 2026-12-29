import { globSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { taggedInFeature, testFileSchema, testFileTextSchema } from "dalbo-vitest-preset";
import type { TaggedInFile } from "dalbo-vitest-preset";
import { parseGherkin } from "quickpickle";
import type { z } from "zod";

/** dalbo's features as their tags are read (slice-062d, Design 7). */

const ROOT = join(import.meta.dirname, "..", "..", "..", "..", "..", "..");
type Path = z.input<typeof testFileSchema>;
export type FeatureText = z.input<typeof testFileTextSchema>;

export const featureOf = (path: Path, text: FeatureText): TaggedInFile =>
  taggedInFeature(testFileSchema.parse(path), testFileTextSchema.parse(text), (words) =>
    parseGherkin(words, false),
  );

export const FEATURES: readonly TaggedInFile[] = globSync("docs/dalbo/features/**/*.feature", {
  cwd: ROOT,
}).map((path) => featureOf(path, readFileSync(join(ROOT, path), "utf8")));
