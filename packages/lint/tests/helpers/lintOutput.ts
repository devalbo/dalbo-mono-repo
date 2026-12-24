import { lintOutputSchema } from "#src/codeSmells/counts.ts";
import type { Smell } from "#src/codeSmells/codeSmells.contract.ts";

/** What oxlint's `--format json` prints, for the tests. */

/** One of the plugin's, as oxlint names it. */
export const found = (smell: Smell, filename: unknown, line?: unknown) => ({
  message: "said",
  code: `code-smells(${smell})`,
  severity: "warning",
  filename,
  labels: line === undefined ? [] : [{ span: { offset: 0, length: 1, line, column: 1 } }],
});

/** The whole of it: `said` as it is, or what was found, in as many files and by as many rules. */
export const printed = (said: unknown, files: unknown = 3, rules: unknown = 23) =>
  lintOutputSchema.parse(
    Array.isArray(said)
      ? JSON.stringify({ diagnostics: said, number_of_files: files, number_of_rules: rules })
      : said,
  );
