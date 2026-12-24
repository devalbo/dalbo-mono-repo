import { availableParallelism, homedir } from "node:os";
import { basename, dirname, join } from "node:path";
import { shownWords } from "dalbo-brands";
import type { ViteUserConfig } from "vitest/config";
import { z } from "zod";
import type { PackageRoot } from "../preset.ts";
import { type TestKind, testReportOf } from "../reports.ts";
import { POOL_FILES } from "./poolFiles.ts";
import { gotLine, waitingLine } from "./said.ts";
import { checkWorkersIn, machineSettingsIn, poolSizeOf, poolsOf } from "./settings.ts";
import { askedBy, filesOf, usualIn } from "./usualTime.ts";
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

/** This process, and the machine it's on. */
export interface Host {
  readonly env: NodeJS.ProcessEnv;
  readonly argv: NodeJS.Process["argv"];
  readonly pid: PoolClaim["pid"];
  readonly home: () => SlotPath;
  readonly cores: Workers;
  readonly files: PoolFiles;
  readonly say: (line: ReturnType<typeof gotLine>) => void;
  readonly atExit: (last: () => void) => void;
}

export const THIS_HOST: Host = {
  env: process.env,
  argv: process.argv,
  pid: process.pid,
  home: homedir,
  cores: availableParallelism(),
  files: POOL_FILES,
  say: (line) => {
    process.stderr.write(`${line}\n`);
  },
  atExit: (last) => {
    process.once("exit", last);
  },
};

const HAD = z
  .templateLiteral([z.number().int(), " ", z.number().int()])
  .transform((had) => had.split(" ").map(Number));

/** What the run round this one has, or this process already: none in a run nothing of ours started. */
const hadBy = ({ env }: Host) => {
  const [pid, workers] = HAD.safeParse(env[RUN_HAS]).data ?? [];
  return pid === undefined ? undefined : { pid, workers: workersSchema.safeParse(workers).data };
};

/** Vitest's own file, as Node is given it; knip, say, loads a config with another. */
const VITEST = /[/\\]vitest(?:\.mjs)?$/u;

/** What this process loads its config to do. */
export const loadedFor = (host: Host): ConfigLoadedFor => {
  const [, program = "", ...args] = host.argv;
  const had = hadBy(host);
  if (had !== undefined && had.pid !== host.pid) return "inside";
  if (!VITEST.test(program) || args[0] === "list" || host.env[ONLY_LISTS] !== undefined)
    return "listing";
  return args.includes("run") || args.includes("--run") ? "tests" : "watching";
};

/** The run's workers, claimed. Only settings that are wrong throw: the pool's own faults leave it with none. */
const got = (root: PackageRoot, kind: TestKind, config: ViteUserConfig, host: Host): Got => {
  const repo = dirname(dirname(root));
  const home = host.home();
  const rules = checkWorkersIn(repo);
  const poolSize = poolSizeOf(machineSettingsIn(home), host.cores);
  const pools = poolsOf(home, poolSize, rules);
  const most = Math.min(...pools.map(({ size }) => size));
  try {
    const { workers, claim, giveBack } = claimWorkers(pools, host.files, {
      ...askedBy(usualIn(join(root, testReportOf(kind))), filesOf(root, config), most, rules),
      who: {
        pid: host.pid,
        workspace: rules.workspace,
        task: poolTaskSchema.parse(`${basename(repo)} ${basename(root)}:${kind}`),
      },
      say: host.say,
      waitingLine,
    });
    host.atExit(giveBack);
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
  host.env[RUN_HAS] = `${host.pid} ${workers ?? 0}`;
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
