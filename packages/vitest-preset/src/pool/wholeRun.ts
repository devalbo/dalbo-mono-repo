import { counted } from "dalbo-brands";
import { z } from "zod";
import type { TestReport } from "#src/reports.ts";
import { type Workers, workersSchema } from "dalbo-shared-dalbo-folder";

type Args = Readonly<NodeJS.Process["argv"]>;

/** Words that leave none of a suite's tests out. */
const LEAVES_NONE_OUT =
  /^(?:run|--run|--coverage(?:\.[\w.]+)?(?:=.*)?|--config=.+|--maxWorkers=\d+%?)$/u;
/** Those with a word of their own after them. */
const NAMES_CONFIG = ["--config", "-c"];
/** `scenarios-quick` is the scenarios one project and one tag pick, each time. */
const PICKS_QUICK = [...NAMES_CONFIG, "--project", "--tagsFilter"];

/**
 * Whether a run given `args` runs all of its suite, by the words our tasks and `pnpm stress` give. Any other word counts
 * as a part, a file's name or `-t` among them: its time is no guide to the suite's (slice-031h; cl-rp1/542).
 */
export const isWhole = (kind: TestReport, args: Args): boolean => {
  const before = kind === "scenarios-quick" ? PICKS_QUICK : NAMES_CONFIG;
  return args.every(
    (arg, at) =>
      LEAVES_NONE_OUT.test(arg) ||
      before.includes(arg) ||
      before.some((name) => name === args[at - 1]),
  );
};

const PERCENT = z.templateLiteral([counted("a part of the cores, in percent", z.int()), "%"]);
const MOST = "--maxWorkers";

/** What was typed after `--maxWorkers`, with `=` or a space. */
const mostTyped = (args: Args) =>
  args.find((arg) => arg.startsWith(`${MOST}=`))?.slice(MOST.length + 1) ??
  args.find((arg, at) => arg !== "" && args[at - 1] === MOST);

/**
 * How many workers whoever started the run said, as Vitest reads it: by `VITEST_MAX_WORKERS`, which it takes before
 * `--maxWorkers`; and there a number, or a part of the cores in percent. What isn't either is left to Vitest.
 */
export const workersTyped = (
  args: Args,
  env: Readonly<NodeJS.ProcessEnv>,
  cores: Workers,
): Workers | undefined => {
  const typed = env["VITEST_MAX_WORKERS"] ?? mostTyped(args);
  const percent = PERCENT.safeParse(typed).data;
  if (percent === undefined) return workersSchema.safeParse(Number(typed)).data;
  const part = Math.round((Number(percent.slice(0, -1)) / 100) * cores);
  return Math.max(1, Math.min(cores, part));
};
