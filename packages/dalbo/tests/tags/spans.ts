import { globSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { spansIn, taggedInFeature, testFileSchema, testFileTextSchema } from "dalbo-vitest-preset";
import { parseGherkin } from "quickpickle";

/**
 * Each feature's scenarios and their lines, as JSON on stdout, for `pnpm quick` (slice-031g). It's dalbo's, having
 * quickpickle, as `testTags.ts` is.
 */

const ROOT = join(import.meta.dirname, "..", "..", "..", "..");
const spans = globSync("docs/dalbo/features/**/*.feature", {
  cwd: ROOT,
  exclude: ["docs/dalbo/features/{e2e,stress}/**"],
}).map((path) => {
  const text = testFileTextSchema.parse(readFileSync(join(ROOT, path), "utf8"));
  const read = taggedInFeature(testFileSchema.parse(path), text, (words) =>
    parseGherkin(words, false),
  );
  return [path, spansIn(text, read)] as const;
});
process.stdout.write(JSON.stringify(Object.fromEntries(spans)));
