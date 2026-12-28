import {
  CHECK_RUN_VARIABLE,
  type SuiteStarting,
  suiteStartingSchema,
  type Workers,
} from "dalbo-shared-dalbo-folder";
import type { Host, Suite } from "./host.ts";
import { hadBy, loadedFor } from "./loadedFor.ts";
import { gotLine } from "./said.ts";
import { checkWorkersIn } from "./settings.ts";
import { type Asked, askedBy, filesOf, keepUsual, partAsks, usualOf } from "./usualTime.ts";
import { isWhole, workersTyped } from "./wholeRun.ts";

/** How many workers a suite asks for, and what's kept of it beside them (slices 031h, 031h2). */

const ONE: Asked = { want: 1, least: 1, patience: 0 };

const ofTyped = (typed: Workers): Asked => ({ want: typed, least: typed, patience: 0 });

/** The most it may have: the workspace's own, where it says fewer than there are. */
const mostFor = (host: Host, { maxWorkersAllowed }: ReturnType<typeof checkWorkersIn>): Workers => {
  const inAll = host.shared().workersInAll();
  return Math.min(inAll, maxWorkersAllowed ?? inAll);
};

/** What the suite asks for. A number somebody typed is that many or none; a run a person has open asks for one. */
const askedFor = ({ repo, name, root, kind, config }: Suite, host: Host): SuiteStarting => {
  const rules = checkWorkersIn(repo);
  const most = mostFor(host, rules);
  const args = host.argv.slice(2);
  const watching = loadedFor(host) === "watching";
  const typed = workersTyped(args, host.env, host.cores);
  const usual = usualOf(root, kind);
  const worksOut = () => {
    if (typed !== undefined) return ofTyped(typed);
    if (watching) return ONE;
    const files = filesOf(root, config);
    return isWhole(kind, args)
      ? askedBy({ usual, files, most }, rules)
      : partAsks(files, most, rules.leastForLong);
  };
  const { want, least, patience } = worksOut();
  return suiteStartingSchema.parse({
    package: name,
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

/** Its usual time kept as it ends; where it can't be, the one before stays, and no suite fails for it. */
const kept: typeof keepUsual = (...run) => {
  try {
    keepUsual(...run);
  } catch {
    // No report, as where Vitest was stopped, or a folder that can't be written.
  }
};

/** Asked once a process, however many configs it loads: the first one's are all the run's. */
export const givenTo = (suite: Suite, host: Host): Workers => {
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
