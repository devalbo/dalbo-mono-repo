import { workersSchema } from "dalbo-shared-dalbo-folder";
import { z } from "zod";
import type { ConfigLoadedFor } from "./workerPool.contract.ts";

/** What a process that loads a Vitest config is about to do, by how it was started (slice-031h, Design 7). */

/** Set by a run for what it starts: its process, and the workers it has. */
export const RUN_HAS = "DALBO_RUN_HAS_WORKERS";
/** Set by `pnpm tests:list`, whose runs skip every test. */
export const ONLY_LISTS = "DALBO_ONLY_LISTS_TESTS";

const HAS = z.templateLiteral([z.number().int(), " ", z.number().int()]);
/** What `RUN_HAS` says: a process, and its workers. */
export type Had = z.output<typeof HAS>;

export interface StartedAs {
  readonly env: Readonly<NodeJS.ProcessEnv>;
  readonly argv: Readonly<NodeJS.Process["argv"]>;
  readonly pid: NodeJS.Process["pid"];
  /** Whether Vitest watches here where it isn't told: by its own default, in a terminal that a person has. */
  readonly watches: boolean;
}

const HAD = HAS.transform((had) => had.split(" ").map(Number));

/** What the run round this one has, or this process already: none in a run nothing of ours started. */
export const hadBy = ({ env }: Pick<StartedAs, "env">) => {
  const [pid, workers] = HAD.safeParse(env[RUN_HAS]).data ?? [];
  return pid === undefined
    ? undefined
    : { pid, workers: workersSchema.safeParse(workers).data ?? 1 };
};

/** Vitest's own file, as Node is given it; knip, say, loads a config with another. */
const VITEST = /[/\\]vitest(?:\.mjs)?$/u;
const RUNS_ONCE = ["run", "--run", "--no-watch", "--watch=false"];
const WATCHES = ["watch", "dev", "--watch", "-w"];
/** A run begun to be stepped through: `--inspect`, `--inspect-brk`, either with its port. */
const STEPPED = /^--inspect(?:-brk|Brk)?(?:=.*)?$/u;

/** Whether somebody is to step through its tests, so it may stand still at any of them. */
export const isSteppedThrough = ({ argv }: Pick<StartedAs, "argv">) =>
  argv.slice(2).some((arg) => STEPPED.test(arg));

export const loadedFor = (started: StartedAs): ConfigLoadedFor => {
  const [, program = "", ...args] = started.argv;
  const had = hadBy(started);
  if (had !== undefined && had.pid !== started.pid) return "inside";
  if (!VITEST.test(program) || args[0] === "list" || started.env[ONLY_LISTS] !== undefined)
    return "listing";
  if (isSteppedThrough(started)) return "watching";
  if (args.some((arg) => RUNS_ONCE.includes(arg))) return "tests";
  const told = args.some((arg) => WATCHES.includes(arg));
  return told || started.watches ? "watching" : "tests";
};
