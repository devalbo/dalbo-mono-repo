import { z } from "zod";
import type { TestKind } from "../reports.ts";
import { workersSchema } from "./workerPool.contract.ts";

/** Words that leave none of a suite's tests out. */
const LEAVES_NONE_OUT =
  /^(?:run|--run|--coverage(?:\.[\w.]+)?(?:=.*)?|--config=.+|--maxWorkers=\d+)$/u;
/** Those with a word of their own after them. */
const NAMES_CONFIG = ["--config", "-c"];
/** `scenarios-quick` is the scenarios one project and one tag pick, each time. */
const PICKS_QUICK = [...NAMES_CONFIG, "--project", "--tagsFilter"];

/**
 * Whether a run given `args` runs all of its suite, by the words our tasks and `pnpm stress` give. Any other word counts
 * as a part, a file's name or `-t` among them: its time is no guide to the suite's (slice-031h; cl-rp1/542).
 */
export const isWhole = (kind: TestKind, args: Readonly<NodeJS.Process["argv"]>) => {
  const before = kind === "scenarios-quick" ? PICKS_QUICK : NAMES_CONFIG;
  return args.every(
    (arg, at) =>
      LEAVES_NONE_OUT.test(arg) ||
      before.includes(arg) ||
      before.some((name) => name === args[at - 1]),
  );
};

const TYPED = z.templateLiteral(["--maxWorkers=", z.number()]);

/** The `--maxWorkers=` a run is given, as `pnpm stress` gives one: Vitest goes by it, so the run claims no more (cl-rp1/556). */
export const workersTyped = (args: Readonly<NodeJS.Process["argv"]>) => {
  const typed = args.find((arg) => TYPED.safeParse(arg).success);
  return workersSchema.safeParse(Number(typed?.split("=")[1])).data;
};
