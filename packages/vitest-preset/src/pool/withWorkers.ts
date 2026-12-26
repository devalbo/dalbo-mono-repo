import { availableParallelism } from "node:os";
import { basename, dirname } from "node:path";
import type { ShownWords } from "dalbo-brands";
import {
  CHECK_RUN_VARIABLE,
  type SharedDalboFolder,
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
import { type Asked, askedBy, filesOf, keepUsual, partAsks, usualOf } from "./usualTime.ts";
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
    SharedDalboFolder,
    "suiteStarting" | "progressed" | "waitsForPerson" | "workersInAll"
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

/** Its usual time kept as it ends; where it can't be, the one before stays, and no suite fails for it. */
const kept: typeof keepUsual = (...run) => {
  try {
    keepUsual(...run);
  } catch {
    // No report, as where Vitest was stopped, or a folder that can't be written.
  }
};

/** What's run: a package's tests of a kind, by a config. */
interface Suite {
  readonly root: PackageRoot;
  readonly kind: TestKind;
  readonly config: ViteUserConfig;
}

const ONE: Asked = { want: 1, least: 1, patience: 0 };

/** What the suite asks for. A number somebody typed is that many or none; a run a person has open asks for one. */
const askedFor = ({ root, kind, config }: Suite, host: Host): SuiteStarting => {
  const rules = checkWorkersIn(dirname(dirname(root)));
  const inAll = host.shared().workersInAll();
  const args = host.argv.slice(2);
  const watching = loadedFor(host) === "watching";
  const typed = workersTyped(args, host.env, host.cores);
  const most = Math.min(inAll, rules.maxWorkersAllowed ?? inAll);
  const usual = usualOf(root, kind);
  const worksOut = () => {
    if (typed !== undefined) return { want: typed, least: typed, patience: 0 };
    if (watching) return ONE;
    const files = filesOf(root, config);
    return isWhole(kind, args)
      ? askedBy(usual, files, most, rules)
      : partAsks(files, most, rules.leastForLong);
  };
  const { want, least, patience } = worksOut();
  return suiteStartingSchema.parse({
    package: basename(root),
    tests: kind,
    run: host.env[CHECK_RUN_VARIABLE] ?? null,
    workspace: rules.workspace,
    workspaceMost: rules.maxWorkersAllowed ?? null,
    typed: typed === undefined ? 0 : 1,
    watching: watching ? 1 : 0,
    usualSeconds: usual === undefined ? null : Math.round(usual / 1000),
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
      kept(suite.root, suite.kind, since);
    });
  }
  return workers;
};

const having = (config: ViteUserConfig, maxWorkers: Workers): ViteUserConfig => ({
  ...config,
  test: { ...config.test, maxWorkers },
});

/** `config` for the package at `root`'s tests of `kind`, with as many workers as it's given, and its progress told. */
export const withWorkers = (
  root: PackageRoot,
  kind: TestKind,
  config: ViteUserConfig,
  host: Host = THIS_HOST,
): ViteUserConfig => {
  const loaded = loadedFor(host);
  if (loaded === "listing") return config;
  if (loaded === "inside") return having(config, 1);
  const workers = givenTo({ root, kind, config }, host);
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
