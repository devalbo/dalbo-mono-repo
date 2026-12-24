import { availableParallelism, homedir } from "node:os";
import { basename, dirname } from "node:path";
import { shownWords } from "dalbo-brands";
import { configDefaults, type ViteUserConfig } from "vitest/config";
import { z } from "zod";
import type { PackageRoot } from "../preset.ts";
import type { TestKind } from "../reports.ts";
import { POOL_FILES } from "./poolFiles.ts";
import { gotLine, waitingLine } from "./said.ts";
import { checkWorkersIn, machineSettingsIn, poolSizeOf, poolsOf } from "./settings.ts";
import { askedBy, filesOf, keepUsual, partAsks, usualOf } from "./usualTime.ts";
import { isWhole, workersTyped } from "./wholeRun.ts";
import { poolTaskSchema, workersSchema } from "./workerPool.contract.ts";
import type { ConfigLoadedFor, Got, PoolClaim } from "./workerPool.contract.ts";
import { claimWorkers } from "./workerPool.ts";
import type { PoolFiles, SlotPath, Workers } from "./workerPool.ts";

/**
 * A run's config with the workers it claims from the machine's pool (slice-031h). Claimed round `settingsOf` and never
 * in it, so settings that are only looked at claim nothing.
 */

/** Set by a run for what it starts: its process, and the workers it has, 0 with no pool. */
export const RUN_HAS = "DALBO_RUN_HAS_WORKERS";
/** Set by `pnpm tests:list`, whose runs skip every test. */
export const ONLY_LISTS = "DALBO_ONLY_LISTS_TESTS";

const HAS = z.templateLiteral([z.number().int(), " ", z.number().int()]);
/** What `RUN_HAS` says: a process, and its workers. */
type Had = z.output<typeof HAS>;

/** This process, and the machine it's on. */
export interface Host {
  readonly env: Readonly<NodeJS.ProcessEnv>;
  /** Sets `RUN_HAS` in it, for what this process starts and for its next config. */
  readonly tell: (had: Had) => void;
  readonly argv: Readonly<NodeJS.Process["argv"]>;
  readonly pid: PoolClaim["pid"];
  readonly home: () => SlotPath;
  readonly cores: Workers;
  /** Whether Vitest watches here where it isn't told: by its own default, in a terminal that a person has. */
  readonly watches: boolean;
  readonly files: PoolFiles;
  readonly say: (line: ReturnType<typeof gotLine>) => void;
  readonly atExit: (last: () => void) => void;
}

export const THIS_HOST: Host = {
  env: process.env,
  tell: (had) => {
    process.env[RUN_HAS] = had;
  },
  argv: process.argv,
  pid: process.pid,
  home: homedir,
  cores: availableParallelism(),
  watches: configDefaults.watch,
  files: POOL_FILES,
  say: (line) => {
    process.stderr.write(`${line}\n`);
  },
  atExit: (last) => {
    process.once("exit", last);
  },
};

const HAD = HAS.transform((had) => had.split(" ").map(Number));

/** What the run round this one has, or this process already: none in a run nothing of ours started. */
const hadBy = ({ env }: Host) => {
  const [pid, workers] = HAD.safeParse(env[RUN_HAS]).data ?? [];
  return pid === undefined ? undefined : { pid, workers: workersSchema.safeParse(workers).data };
};

/** Vitest's own file, as Node is given it; knip, say, loads a config with another. */
const VITEST = /[/\\]vitest(?:\.mjs)?$/u;

const RUNS_ONCE = ["run", "--run", "--no-watch", "--watch=false"];
const WATCHES = ["watch", "dev", "--watch", "-w"];

/** What this process loads its config to do. */
export const loadedFor = (host: Host): ConfigLoadedFor => {
  const [, program = "", ...args] = host.argv;
  const had = hadBy(host);
  if (had !== undefined && had.pid !== host.pid) return "inside";
  if (!VITEST.test(program) || args[0] === "list" || host.env[ONLY_LISTS] !== undefined)
    return "listing";
  if (args.some((arg) => RUNS_ONCE.includes(arg))) return "tests";
  const told = args.some((arg) => WATCHES.includes(arg));
  return told || host.watches ? "watching" : "tests";
};

/** Its usual time kept as it ends; where it can't be, the one before stays, and no suite fails for it. */
const kept: typeof keepUsual = (...run) => {
  try {
    keepUsual(...run);
  } catch {
    // No report, as where Vitest was stopped, or a folder that can't be written.
  }
};

/** The run's workers, claimed. Only settings that are wrong throw: the pool's own faults leave it with none. */
const got = (root: PackageRoot, kind: TestKind, config: ViteUserConfig, host: Host): Got => {
  const repo = dirname(dirname(root));
  const home = host.home();
  const rules = checkWorkersIn(repo);
  const poolSize = poolSizeOf(machineSettingsIn(home), host.cores);
  const pools = poolsOf(home, poolSize, rules);
  const args = host.argv.slice(2);
  const most = Math.min(...pools.map(({ size }) => size), workersTyped(args) ?? poolSize);
  const files = filesOf(root, config);
  const whole = isWhole(kind, args);
  try {
    const { workers, claim, giveBack } = claimWorkers(pools, host.files, {
      ...(whole
        ? askedBy(usualOf(root, kind), files, most, rules)
        : partAsks(files, most, rules.leastForLong)),
      who: {
        pid: host.pid,
        workspace: rules.workspace,
        task: poolTaskSchema.parse(`${basename(repo)} ${basename(root)}:${kind}`),
      },
      say: host.say,
      waitingLine,
    });
    host.atExit(() => {
      giveBack();
      if (whole) kept(root, kind, claim.since);
    });
    return { is: "workers", workers, poolSize, claim };
  } catch (error) {
    return { is: "no-pool", why: shownWords(String(error)) };
  }
};

/** Claimed once a process, however many configs it loads: the first one's are all the run's. */
const workersFor = (
  root: PackageRoot,
  kind: TestKind,
  config: ViteUserConfig,
  host: Host,
): Workers | undefined => {
  if (loadedFor(host) !== "tests") return undefined;
  const had = hadBy(host);
  if (had !== undefined) return had.workers;
  const its = got(root, kind, config, host);
  host.say(gotLine(its));
  const workers = its.is === "workers" ? its.workers : undefined;
  host.tell(`${host.pid} ${workers ?? 0}`);
  return workers;
};

/** `config` for the package at `root`'s tests of `kind`, with as many workers as the pool lets it have. */
export const withWorkers = (
  root: PackageRoot,
  kind: TestKind,
  config: ViteUserConfig,
  host: Host = THIS_HOST,
): ViteUserConfig => {
  const maxWorkers = workersFor(root, kind, config, host);
  return maxWorkers === undefined ? config : { ...config, test: { ...config.test, maxWorkers } };
};
