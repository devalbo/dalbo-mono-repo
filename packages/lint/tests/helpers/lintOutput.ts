import { type LintOutput, lintOutputSchema } from "#src/codeSmells/counts.ts";
import type { Smell } from "#src/codeSmells/codeSmells.contract.ts";
import type { Count, Json, Words } from "#tests/helpers/written.ts";

/** What oxlint's `--format json` prints, for the tests. */

/** Where one is. */
type At = readonly [filename: Words, line?: Count];

interface Warned {
  readonly message: Words;
  readonly code: Words;
  readonly severity: "warning";
  readonly filename: Words;
  readonly labels: readonly Json[];
}
/** Any rule's, by the name oxlint prints it under. */
export const warned = (code: Words, ...[filename, line]: At): Warned => ({
  message: "said",
  code,
  severity: "warning",
  filename,
  labels: line === undefined ? [] : [{ span: { offset: 0, length: 1, line, column: 1 } }],
});

/** One of the plugin's, as oxlint names it. */
export const found = (smell: Smell, ...at: At): Warned => warned(`code-smells(${smell})`, ...at);

/** The whole of it: `said` as it is, or what was found, in as many files and by as many rules. */
export const printed = (
  said: Words | readonly (Warned | Json)[],
  files: Count = 3,
  rules: Count = 22,
): LintOutput =>
  lintOutputSchema.parse(
    typeof said === "string"
      ? said
      : JSON.stringify({ diagnostics: said, number_of_files: files, number_of_rules: rules }),
  );
