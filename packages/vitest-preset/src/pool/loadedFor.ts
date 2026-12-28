import { counted, type Inferred } from "dalbo-brands";
import { type Workers, workersSchema } from "dalbo-shared-dalbo-folder";
import { z } from "zod";
import type { ConfigLoadedFor } from "./workerPool.contract.ts";

/** What a process that loads a Vitest config is about to do, by how it was started (slice-031h, Design 7). */

/** Set by a run for what it starts: its process, and the workers it has. */
export const RUN_HAS = "DALBO_RUN_HAS_WORKERS";
/** Set by `pnpm tests:list`, whose runs skip every test. */
export const ONLY_LISTS = "DALBO_ONLY_LISTS_TESTS";

const wholeSchema = counted("a process's id, or how many workers it has", z.number().int());
const HAS = z.templateLiteral([wholeSchema, " ", wholeSchema]);
/** What `RUN_HAS` says: a process, and its workers. */
export type Had = Inferred<typeof HAS>;

export interface StartedAs {
  readonly env: Readonly<NodeJS.ProcessEnv>;
  readonly argv: Readonly<NodeJS.Process["argv"]>;
  readonly pid: NodeJS.Process["pid"];
  /** Whether Vitest watches here where it isn't told: by its own default, in a terminal that a person has. */
  readonly watches: boolean;
}

const HAD = HAS.transform((had) => had.split(" ").map(Number));

interface RunRound {
  readonly pid: StartedAs["pid"];
  readonly workers: Workers;
}
/** What the run round this one has, or this process already: none in a run nothing of ours started. */
export const hadBy = ({ env }: Pick<StartedAs, "env">): RunRound | undefined => {
  const [pid, workers] = HAD.safeParse(env[RUN_HAS]).data ?? [];
  return pid === undefined
    ? undefined
    : { pid, workers: workersSchema.safeParse(workers).data ?? 1 };
};

/** Vitest's own file, as Node is given it; knip, say, loads a config with another. */
const VITEST = /[/\\]vitest(?:\.mjs)?$/u;
type Arg = StartedAs["argv"][number];
const RUNS_ONCE: ReadonlySet<Arg> = new Set<Arg>(["run", "--run", "--no-watch", "--watch=false"]);
const WATCHES: ReadonlySet<Arg> = new Set<Arg>(["watch", "dev", "--watch", "-w"]);
/** A run begun to be stepped through: `--inspect`, `--inspect-brk`, either with its port. */
const STEPPED = /^--inspect(?:-brk|Brk)?(?:=.*)?$/u;

/** Whether somebody is to step through its tests, so it may stand still at any of them. */
export const isSteppedThrough = ({ argv }: Pick<StartedAs, "argv">): boolean =>
  argv.slice(2).some((arg) => STEPPED.test(arg));

const isListing = ({ argv, env }: StartedAs) =>
  !VITEST.test(argv[1] ?? "") || argv[2] === "list" || env[ONLY_LISTS] !== undefined;

export const loadedFor = (started: StartedAs): ConfigLoadedFor => {
  const had = hadBy(started);
  if (had !== undefined && had.pid !== started.pid) return "inside";
  if (isListing(started)) return "listing";
  if (isSteppedThrough(started)) return "watching";
  const args = started.argv.slice(2);
  if (args.some((arg) => RUNS_ONCE.has(arg))) return "tests";
  return started.watches || args.some((arg) => WATCHES.has(arg)) ? "watching" : "tests";
};
