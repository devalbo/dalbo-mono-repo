import { globSync } from "node:fs";
import { availableParallelism } from "node:os";
import { basename, dirname, join } from "node:path";
import type { ShownWords } from "dalbo-brands";
import {
  CHECK_RUN_VARIABLE,
  type SharedDalboFolderWithUsualTimes,
  sharedDalboFolder,
  type SuiteStarting,
  suiteStartingSchema,
  type Workers,
} from "dalbo-shared-dalbo-folder";
import { configDefaults, type ViteUserConfig } from "vitest/config";
import type { PackageRoot } from "#src/preset.ts";
import type { TestKind } from "#src/reports.ts";
import {
  type Had,
  hadBy,
  isSteppedThrough,
  loadedFor,
  RUN_HAS,
  type StartedAs,
} from "./loadedFor.ts";
import { progressTold } from "./progressTold.ts";
import { gotLine } from "./said.ts";
import { checkWorkersIn } from "./settings.ts";
import { type Asked, askedBy, filesOf, partAsks, wholeRunIn } from "./usualTime.ts";
import { isWhole, workersTyped } from "./wholeRun.ts";

/**
 * A run's config with the workers it's given of the computer's (slices 031h, 031h2). Asked for round `settingsOf` and never
 * in it, so settings that are only looked at ask for nothing. What it asks is worked out here; who has which, in the shared folder.
 */

/** This process, and the computer it's on. */
export interface Host extends StartedAs {
  /** Sets `RUN_HAS` in it, for what this process starts and for its next config. */
  readonly tell: (had: Had) => void;
  readonly cores: Workers;
  readonly shared: () => Pick<
    SharedDalboFolderWithUsualTimes,
    | "suiteStarting"
    | "progressed"
    | "waitsForPerson"
    | "workersInAll"
    | "usualSeconds"
    | "wholeRunTook"
  >;
  readonly say: (line: ShownWords) => void;
  readonly atExit: (last: () => void) => void;
}

export const THIS_HOST: Host = {
  env: process.env,
  tell: (had) => {
    process.env[RUN_HAS] = had;
  },
  argv: process.argv,
  pid: process.pid,
  cores: availableParallelism(),
  watches: configDefaults.watch,
  shared: sharedDalboFolder,
  say: (line) => {
    process.stderr.write(`${line}\n`);
  },
  atExit: (last) => {
    process.once("exit", last);
  },
};

/** What a whole run took, told as it ends; where there's no telling, the time before stays, and no suite fails for it. */
const told = (
  { root, kind }: Suite,
  since: Parameters<typeof wholeRunIn>[2],
  tell: SharedDalboFolderWithUsualTimes["wholeRunTook"],
): void => {
  try {
    const seconds = wholeRunIn(root, kind, since);
    if (seconds !== null) tell(seconds);
  } catch {
    // No report, as where Vitest was stopped.
  }
};

/** What's run: tests of a kind, by a config. */
interface Suite {
  /** The repo's root, where its settings are. */
  readonly repo: ReturnType<typeof dirname>;
  /** What the record calls it: the package's folder's name. */
  readonly name: SuiteStarting["package"];
  /** The package's folder, or the repo's own for a run of every package. */
  readonly root: PackageRoot;
  readonly kind: TestKind;
  readonly config: ViteUserConfig;
}

const { package: nameSchema, tests: testsSchema } = suiteStartingSchema.shape;
const ONE: Asked = { want: 1, least: 1, patience: 0 };

/** What the suite asks for. A number somebody typed is that many or none; a run a person has open asks for one. */
const askedFor = ({ repo, name, root, kind, config }: Suite, host: Host): SuiteStarting => {
  const rules = checkWorkersIn(repo);
  const shared = host.shared();
  const inAll = shared.workersInAll();
  const args = host.argv.slice(2);
  const watching = loadedFor(host) === "watching";
  const typed = workersTyped(args, host.env, host.cores);
  const most = Math.min(inAll, rules.maxWorkersAllowed ?? inAll);
  const { workspace } = rules;
  const usualSeconds = shared.usualSeconds({
    workspace,
    package: name,
    tests: testsSchema.parse(kind),
  });
  const worksOut = () => {
    if (typed !== undefined) return { want: typed, least: typed, patience: 0 };
    if (watching) return ONE;
    const files = filesOf(root, config);
    return isWhole(kind, args)
      ? askedBy(usualSeconds === null ? undefined : usualSeconds * 1000, files, most, rules)
      : partAsks(files, most, rules.leastForLong);
  };
  const { want, least, patience } = worksOut();
  return suiteStartingSchema.parse({
    package: name,
    tests: kind,
    run: host.env[CHECK_RUN_VARIABLE] ?? null,
    workspace,
    workspaceMost: rules.maxWorkersAllowed ?? null,
    typed: typed === undefined ? 0 : 1,
    watching: watching ? 1 : 0,
    usualSeconds,
    most: want,
    least,
    patienceMs: Math.round(patience),
  });
};

/** Asked once a process, however many configs it loads: the first one's are all the run's. */
const givenTo = (suite: Suite, host: Host): Workers => {
  const had = hadBy(host);
  if (had !== undefined) return had.workers;
  const since = Date.now();
  const shared = host.shared();
  const asks = askedFor(suite, host);
  const workers = shared.suiteStarting(asks);
  host.say(gotLine(workers, shared.workersInAll(), asks));
  host.tell(`${host.pid} ${workers}`);
  if (asks.watching === 0 && isWhole(suite.kind, host.argv.slice(2))) {
    host.atExit(() => {
      told(suite, since, shared.wholeRunTook);
    });
  }
  return workers;
};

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
  const progress = progressTold({
    progressed,
    waitsForPerson,
    workers,
    watching: loaded === "watching",
    stepped: isSteppedThrough(host),
  });
  return having({ ...config, plugins: [...(config.plugins ?? []), progress] }, workers);
};

/** `config` for the package at `root`'s tests of `kind`, with as many workers as it's given, and its progress told. */
export const withWorkers = (
  root: PackageRoot,
  kind: TestKind,
  config: ViteUserConfig,
  host: Host = THIS_HOST,
): ViteUserConfig =>
  givenIn(
    { repo: dirname(dirname(root)), name: nameSchema.parse(basename(root)), root, kind, config },
    host,
  );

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
export const everyPackageWithWorkers = (
  repo: PackageRoot,
  host: Host = THIS_HOST,
): ViteUserConfig => {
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
