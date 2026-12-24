// Copied from bfg-mono-repo, tooling/scripts/src/packages/conventionReading.ts, at 7ce6e0de020e62c8178cee8010aaeb97934e9b3f.
import { existsSync } from "node:fs";
import { join } from "node:path";
import type { Inferred } from "@brute-force-games/brands";
import type { CheckReport } from "#src/lintDisables/check.ts";
import { reasonWords, readJsonWithComments } from "#src/parts.ts";
import type { Workspace } from "#src/workspace/workspace.ts";
import { findingWhatSchema } from "./conventionFindings.ts";
import { optionsSchema, tsconfigFileSchema, tsconfigSchema } from "./conventionTsconfig.ts";
import type { PackageTsconfig, Presets, Tsconfig } from "./conventionTsconfig.ts";

/**
 * What config-by-convention reads (roadmap slice-254, piece E): typescript-config's presets, each
 * package's tsconfigs, and the folders the root's oxlint.config.ts gives the react preset, as
 * lint-disables-approved loads it. Each reading is its value, or the line saying why it can't be.
 */

/** Where typescript-config's presets are, from the root. */
const PRESETS_FOLDER = "packages/config/typescript-config";

/** A reading: its value, or the line saying why it can't be read. */
type Reading<T> = T | CheckReport["lines"][number];

/** A glob of the root's lint, from the root. */
type Glob = Inferred<typeof findingWhatSchema>;

/** The tsconfig at `path` from `root`, comments allowed. */
const tsconfigAt = (root: Glob, path: Glob): Reading<Tsconfig> => {
  const read = readJsonWithComments(join(root, path), tsconfigSchema);
  return read.kind === "read"
    ? read.value
    : read.unusable.map(({ reason }) => `✗ ${path}: ${reasonWords(reason)}`).join("; ");
};

/** `config`'s own `lib`, if it sets one. */
const libOf = (config: Tsconfig) =>
  Object.entries(config.compilerOptions ?? {}).find(([key]) => key === "lib")?.[1];

/** typescript-config's base options and each preset's `lib`. */
const presetsIn = (root: Glob): Reading<Presets> => {
  const base = tsconfigAt(root, findingWhatSchema.parse(`${PRESETS_FOLDER}/tsconfig.base.json`));
  const browser = tsconfigAt(
    root,
    findingWhatSchema.parse(`${PRESETS_FOLDER}/tsconfig.browser.json`),
  );
  if (typeof base === "string") {
    return base;
  }
  if (typeof browser === "string") {
    return browser;
  }
  return {
    base: optionsSchema.parse(base.compilerOptions ?? {}),
    libs: { base: libOf(base), tests: libOf(base), browser: libOf(browser) },
  };
};

/** `pkg`'s tsconfig.json and, if it has one, its tsconfig.build.json. */
const tsconfigsOf = (
  root: Glob,
  { name, folder }: Workspace["packages"][number],
): readonly Reading<PackageTsconfig>[] =>
  tsconfigFileSchema.options
    .filter((file) => existsSync(join(root, folder, file)))
    .map((file) => {
      const config = tsconfigAt(root, findingWhatSchema.parse(`${folder}/${file}`));
      return typeof config === "string" ? config : { name, folder, file, config };
    });

export type { Glob, Reading };
export { presetsIn, tsconfigsOf };
