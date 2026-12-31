import { globSync } from "node:fs";
import { basename, dirname, join } from "node:path";
import { suiteStartingSchema, type Workers } from "dalbo-shared-dalbo-folder";
import type { ViteUserConfig } from "vitest/config";
import type { PackageRoot } from "#src/preset.ts";
import type { TestReport } from "#src/reports.ts";
import { givenTo } from "./asks.ts";
import { type Host, type Suite, THIS_HOST } from "./host.ts";
import { isSteppedThrough, loadedFor } from "./loadedFor.ts";
import { progressTold } from "./progressTold.ts";

/**
 * A run's config with the workers it's given of the computer's (slices 031h, 031h2). Asked for round `settingsOf` and never
 * in it, so settings that are only looked at ask for nothing. What it asks is worked out here; who has which, in the shared folder.
 */

const having = (config: ViteUserConfig, maxWorkers: Workers): ViteUserConfig => ({
  ...config,
  test: { ...config.test, maxWorkers },
});

const givenIn = (suite: Suite, host: Host): ViteUserConfig => {
  const { config } = suite;
  const loaded = loadedFor(host);
  if (loaded === "listing") return config;
  if (loaded === "inside") return having(config, 1);
  const workers = givenTo(suite, host);
  const { progressed, waitsForPerson } = host.shared();
  const told = progressTold({
    progressed,
    waitsForPerson,
    workers,
    watching: loaded === "watching",
    stepped: isSteppedThrough(host),
  });
  return having({ ...config, plugins: [...(config.plugins ?? []), told] }, workers);
};

const nameSchema = suiteStartingSchema.shape.package;

type WithWorkers = (root: PackageRoot, kind: TestReport, config: ViteUserConfig) => ViteUserConfig;
/**
 * `config` for the package at `root`'s tests of `kind`, with as many workers as `host` gives it, and its progress told. It goes by its folder's
 * name in small letters: StrykerJS's copy of a package is in a folder with capitals (slice-069a).
 */
export const withWorkersOf =
  (host: Host): WithWorkers =>
  (root, kind, config) =>
    givenIn(
      {
        repo: dirname(dirname(root)),
        name: nameSchema.parse(basename(root).toLowerCase()),
        root,
        kind,
        config,
      },
      host,
    );
/** The same, of this computer. */
export const withWorkers: WithWorkers = (root, kind, config) =>
  withWorkersOf(THIS_HOST)(root, kind, config);

const EVERY_PACKAGE = nameSchema.parse("every-package");
/** Each package's own config, as a project by the package's name: they all call themselves `unit`, and Vitest takes a name once. */
const packagesIn = (repo: PackageRoot) =>
  globSync("packages/*/vitest.config.ts", { cwd: repo })
    .toSorted()
    .map((config) => ({
      extends: join(repo, config),
      root: join(repo, dirname(config)),
      test: { name: basename(dirname(config)) },
    }));
/** The files those run, for how many workers to ask for: each project's own config says which, and isn't loaded yet. */
const THEIR_FILES: ViteUserConfig = { test: { include: ["packages/*/tests/**/*.test.ts"] } };

/** One run of every package's unit tests, from the repo's root: each is a project, and they share the one run's workers. */
export const everyPackageWithWorkers = (repo: PackageRoot, host: Host): ViteUserConfig => {
  const suite: Suite = { repo, name: EVERY_PACKAGE, root: repo, kind: "unit", config: THEIR_FILES };
  const { test, plugins } = givenIn(suite, host);
  return {
    ...(plugins === undefined ? {} : { plugins }),
    test: {
      projects: packagesIn(repo),
      ...(test?.maxWorkers === undefined ? {} : { maxWorkers: test.maxWorkers }),
    },
  };
};
