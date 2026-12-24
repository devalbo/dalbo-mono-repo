/** From bfg-mono-repo's tooling/scripts/src/ratchets/codeSmells/counts.ts at 7ce6e0de0. */
import { counted, freeText } from "@brute-force-games/brands";
import type { Inferred } from "@brute-force-games/brands";
import { z } from "zod";
import { filePathSchema, lintRuleSchema } from "#src/brands.ts";
import { packageOf, packagesIn } from "#src/ratchets/folderSizes/sizes.ts";
import type { Part, Smell } from "./smells.ts";
import { PLUGIN_NAME, partOf, smellSchema } from "./smells.ts";

/**
 * code-smells' sites (roadmap slice-221): what oxlint's `--format json` reports with the plugin's
 * rules on, each diagnostic one site, put in its package, by the package.json folders git lists
 * (the root's own for a file outside every package; a check fixture's files are their package's),
 * and in its part, src or tests.
 */

/** Where a diagnostic points: the line its first label starts on. */
const labelSchema = z.object({
  span: z.object({ line: counted("the line a site starts on", z.number().int().positive()) }),
});

const diagnosticSchema = z.object({
  code: lintRuleSchema,
  message: freeText("what oxlint says of a site"),
  filename: filePathSchema,
  labels: z.array(labelSchema),
});
type Diagnostic = Inferred<typeof diagnosticSchema>;

/** oxlint's report, as `--format json` writes it. */
const reportSchema = z.object({ diagnostics: z.array(diagnosticSchema) });
type OxlintReport = Inferred<typeof reportSchema>;

/** One smell, where it is. */
interface Site {
  readonly package: string;
  readonly part: Part;
  readonly smell: Smell;
  readonly file: string;
  readonly line: number;
}

/** What the run found: each smell's site, and each diagnostic that isn't one of the plugin's. */
interface Found {
  readonly sites: readonly Site[];
  readonly strays: readonly Diagnostic[];
}

/** A rule's name as oxlint reports one of the plugin's: `code-smells(let)`. */
const PLUGIN_RULE = new RegExp(`^${PLUGIN_NAME}\\((?<rule>[^)]+)\\)$`, "u");

/** The smell `rule` names, if it's one of the plugin's rules. */
const smellOf = (rule: Diagnostic["code"]): Smell | undefined => {
  const parsed = smellSchema.safeParse(PLUGIN_RULE.exec(rule)?.groups?.rule);
  return parsed.success ? parsed.data : undefined;
};

/** The sites in `report`, among `paths`, the files git lists from the root. */
const sitesIn = (report: OxlintReport, paths: readonly string[]): Found => {
  const listed = new Set(paths);
  const packages = packagesIn(paths);
  const inRepo = report.diagnostics.filter(({ filename }) => listed.has(filename));
  const sites = inRepo.flatMap(({ code, filename, labels }): readonly Site[] => {
    const smell = smellOf(code);
    return smell === undefined
      ? []
      : [
          {
            package: packageOf(filename, packages) ?? ".",
            part: partOf(filename),
            smell,
            file: filename,
            line: labels[0]?.span.line ?? 1,
          },
        ];
  });
  return { sites, strays: inRepo.filter(({ code }) => smellOf(code) === undefined) };
};

export type { Diagnostic, Found, Site };
export { reportSchema, sitesIn };
