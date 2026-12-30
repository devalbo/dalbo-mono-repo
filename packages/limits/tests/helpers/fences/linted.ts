import { execFile } from "node:child_process";
import { mkdirSync, realpathSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { defaultBranded, freeText, type Inferred } from "dalbo-brands";
import { tempFolder } from "dalbo-vitest-preset";
import { z } from "zod";
import type { Fence, FenceRow } from "./planted.ts";

/**
 * The repo's own lint run over rows of imports (slice-031f, FENCE-1), in a temp folder: a folder a row, each laid out
 * as the repo is, so no planted file is ever in the repo.
 */

const ROOT = join(import.meta.dirname, "..", "..", "..", "..", "..");
const RULE = "no-restricted-imports";

/** What the lint said of one import. */
const refusalSchema = defaultBranded("LintRefusal", z.string().min(1)).schema();
export type LintRefusal = Inferred<typeof refusalSchema>;
/** By the row's place in the list: what refused it, none where it was let by. */
export type Linted = readonly (readonly LintRefusal[])[];

/** All it printed. */
const printedSchema = defaultBranded("LintPrinted", z.string()).schema();
type LintPrinted = Inferred<typeof printedSchema>;

const saidSchema = z.object({
  diagnostics: z.array(
    z.object({
      code: freeText("a rule, as the lint names it"),
      message: freeText("what the lint says"),
      help: freeText("what the lint suggests").prefault(""),
      filename: freeText("a planted file, by its row's folder"),
    }),
  ),
});

/** The repo's config, its globs taken a folder deeper, with `without` taken out of every override that has it. */
const configOf = (without: Fence | null) => `
import config from ${JSON.stringify(join(ROOT, "oxlint.config.ts"))};
const without = ${JSON.stringify(without)};
const kept = (rules) => {
  if (without === null || rules?.["${RULE}"] === undefined) return rules;
  const [severity, { patterns, ...rest }] = rules["${RULE}"];
  const left = patterns.filter(({ message }) => !message.includes(without));
  return { ...rules, "${RULE}": [severity, { ...rest, patterns: left }] };
};
export default {
  ...config,
  overrides: config.overrides.map((override) => ({
    ...override,
    files: override.files.map((glob) => "*/" + glob),
    rules: kept(override.rules),
  })),
};
`;

/** What the lint said of each row; its own words, where it couldn't use the config. */
const refusalsIn = (printed: LintPrinted, rows: readonly FenceRow[]): Linted => {
  if (!printed.trimStart().startsWith("{")) throw new Error(`the lint didn't run: ${printed}`);
  const said = saidSchema
    .parse(JSON.parse(printed))
    .diagnostics.filter(({ code }) => code.includes(RULE));
  return rows.map((_row, index) =>
    said
      .filter(({ filename }) => filename.startsWith(`${String(index)}/`))
      .map(({ message, help }) => refusalSchema.parse(`${message} ${help}`)),
  );
};

/** Every row's file written, and a run of the lint over them all, `without` a fence or whole. */
export const linting = (
  rows: readonly FenceRow[],
): ((without: Fence | null) => Promise<Linted>) => {
  // Its real path: the lint matches globs by it, and macOS's temp folder is behind a link.
  const folder = realpathSync(tempFolder("dalbo-fences-"));
  for (const [index, { at, code }] of rows.entries()) {
    const file = join(folder, String(index), at);
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, code);
  }
  return (without) => {
    const config = join(folder, `${without?.replaceAll(/\W/gu, "-") ?? "whole"}.config.ts`);
    writeFileSync(config, configOf(without));
    const { promise, resolve } = Promise.withResolvers<LintPrinted>();
    execFile(
      join(ROOT, "node_modules", ".bin", "oxlint"),
      ["-c", config, "--format", "json", "."],
      { cwd: folder, maxBuffer: 64 * 1024 * 1024 },
      (_exit, stdout) => {
        resolve(printedSchema.parse(stdout));
      },
    );
    // Read here, not as the lint ends: what throws there fails nothing, and the test waits for good (slice-062f).
    return promise.then((printed) => refusalsIn(printed, rows));
  };
};
