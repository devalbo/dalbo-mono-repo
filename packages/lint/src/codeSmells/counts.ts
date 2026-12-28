/** From bfg-mono-repo's tooling/scripts/src/ratchets/codeSmells/counts.ts at 7ce6e0de0. */
import { counted, defaultBranded, shownWords } from "dalbo-brands";
import type { Inferred, ShownWords } from "dalbo-brands";
import { packagesIn } from "dalbo-limits";
import type { RepoPath } from "dalbo-limits";
import { z } from "zod";
import { smellSchema, smellSiteSchema } from "./codeSmells.contract.ts";
import type { SmellSite } from "./codeSmells.contract.ts";
import { PLUGIN_NAME, partOf } from "#src/codeSmells/rules/smells.ts";

/**
 * code-smells' sites: what oxlint's `--format json` reports with the plugin's rules on, each diagnostic one site, put in
 * its package, by the package.json folders git lists (the root for a file in none; a fixture's are its package's), and in
 * its part. What it printed decides, never its exit code.
 */

/** A package's TypeScript, its tests' and config files' too, or a file at the root: `naked-types`' files, the archive's not. */
export const HELD = /^(?:packages\/.+|[^/]+)\.[cm]?tsx?$/u;

export const lintOutputSchema = defaultBranded("SmellsLintOutput", z.string()).schema();
export type LintOutput = Inferred<typeof lintOutputSchema>;

export const siteLineSchema = counted("the line a site starts on", z.number().int().positive());
const diagnosticSchema = z.object({
  message: defaultBranded("SmellsLintSaid", z.string()).schema(),
  // Neither is there where a file doesn't parse.
  code: defaultBranded("SmellsLintCode", z.string()).schema().optional(),
  filename: defaultBranded("SmellsLintFile", z.string()).schema().optional(),
  labels: z.array(z.object({ span: z.object({ line: siteLineSchema }) })),
});
type Diagnostic = Inferred<typeof diagnosticSchema>;
const outputSchema = z.object({
  diagnostics: z.array(diagnosticSchema),
  number_of_files: counted("how many files oxlint read for the smells", z.number()),
  number_of_rules: counted("how many of the smells' rules oxlint ran", z.number()),
});

/** Every site found; or why there's no telling, and whether that's a file's doing or the lint's not running as it should. */
export type SitesRead =
  | { readonly is: "read"; readonly sites: readonly SmellSite[] }
  | {
      readonly is: "not-a-smell" | "not-run";
      readonly lines: readonly ShownWords[];
    };

/** A rule's name as oxlint reports one of the plugin's: `code-smells(let)`. */
const PLUGIN_RULE = new RegExp(String.raw`^${PLUGIN_NAME}\((?<rule>[^)]+)\)$`, "u");

const outputIn = (text: LintOutput): Inferred<typeof outputSchema> | null => {
  try {
    return outputSchema.safeParse(JSON.parse(text)).data ?? null;
  } catch {
    return null;
  }
};

/** The package `file` is in, the deepest holding it, or `.`. */
export const packageOf = (
  file: ReturnType<ShownWords["trim"]>,
  packages: readonly RepoPath[],
): RepoPath | "." =>
  packages
    .filter((folder) => file.startsWith(`${folder}/`))
    .toSorted((a, b) => b.length - a.length)[0] ?? ".";

/** One diagnostic as a smell's site, or null for anything else the lint said. */
const siteOf = (
  { code, filename, labels }: Diagnostic,
  packages: readonly RepoPath[],
): SmellSite | null => {
  const file = filename ?? "";
  return (
    smellSiteSchema.safeParse({
      package: packageOf(file, packages),
      part: partOf(file),
      smell: PLUGIN_RULE.exec(code ?? "")?.groups?.["rule"],
      file,
      line: labels[0]?.span.line ?? 1,
    }).data ?? null
  );
};

/** The sites in what the lint `printed` of `files`, among `paths`, every file git lists. */
export const sitesIn = (
  printed: LintOutput,
  files: readonly RepoPath[],
  paths: readonly RepoPath[],
): SitesRead => {
  const output = outputIn(printed);
  if (output === null)
    return { is: "not-run", lines: [shownWords("✗ oxlint didn't print what it found as JSON")] };
  const packages = packagesIn(paths);
  const each = output.diagnostics.map((found) => ({ found, site: siteOf(found, packages) }));
  const others = each.flatMap(({ found, site }) =>
    site === null
      ? [shownWords(`✗ ${found.filename ?? "no file named"}: not a smell: ${found.message}`)]
      : [],
  );
  const sites = each.map(({ site }) => site).filter((site) => site !== null);
  if (others.length > 0) return { is: "not-a-smell", lines: others };
  const smells = smellSchema.options.length;
  const wrong = [
    ...(output.number_of_rules === smells
      ? []
      : [`✗ oxlint ran ${String(output.number_of_rules)} rules, and not the ${String(smells)}`]),
    ...(output.number_of_files === files.length
      ? []
      : [
          `✗ oxlint read ${String(output.number_of_files)} files, and git lists ${String(files.length)}`,
        ]),
  ].map((said) => shownWords(said));
  return wrong.length > 0 ? { is: "not-run", lines: wrong } : { is: "read", sites };
};
