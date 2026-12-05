import type { Context } from "../adapters/ports.ts";
import { checkAll } from "../commands/all.ts";
import { exceptions } from "../commands/exceptions.ts";
import { listFacts, serveRelay, type StoreArgs, writeFacts } from "../commands/facts.ts";
import { record } from "../commands/history.ts";
import { installHooks } from "../commands/hooks.ts";
import { installSkills } from "../commands/skills.ts";
import { candidate } from "../commands/merge/candidate.ts";
import { land } from "../commands/merge/land.ts";
import { duration, short } from "../commands/merge/record.ts";
import { runCheck } from "../commands/runCheck.ts";
import { listRuns } from "../commands/runs.ts";
import { listSmells } from "../commands/smells.ts";
import { times } from "../commands/times.ts";
import { verdict, verdictPassed } from "../commands/verdict.ts";
import { checkNameSchema } from "../schemas/names.ts";
import {
  argument,
  command,
  message,
  constant,
  multiple,
  object,
  option,
  optional,
  or,
  string,
} from "@optique/core";
import {
  CHECK_FAILED,
  flagged,
  type Handler,
  PASSED,
  settle,
  storeOf,
  storeWords,
  taking,
  UNABLE,
  valued,
} from "./args.ts";
import { BELIEF_HANDLERS, BELIEF_USAGE } from "./beliefs.ts";
import { COORD_HANDLERS, COORD_USAGE } from "./coord.ts";
import { AREA_HANDLERS } from "./areaCli.ts";
import { SLICE_HANDLERS } from "./sliceCli.ts";
import { SLOT_HANDLERS } from "./slotCli.ts";
import { REPORT_HANDLERS, REPORT_USAGE } from "./report.ts";
import {
  renderCache,
  renderExceptions,
  renderResult,
  renderRuns,
  renderSmells,
  renderTimes,
  renderVerdict,
} from "./render.ts";

export { ALL_TASKS } from "../commands/all.ts";

export const USAGE = `usage:
  dalbo [all] [--force] [store]   run every check through moon, record the run, give the verdict
  dalbo run <check>           run one check in this package (what moon's tasks call)
  dalbo record [store]         append moon's last run to this machine's history, and to the store if named
  dalbo facts write --json '<fact or [facts]>' [store]   write facts; each is written once
  dalbo facts list <type> [store]   every fact of a type, one JSON line each (an unknown type lists them)
  dalbo runs [--running] [store]   every run dalbo all began: who, how it ended or that it never did, its cache share
  dalbo smells [--project p] [store]   each project's code smells, from its latest lint run
  dalbo relay [--port 4398]   serve the relay Evolu authors sync through, until stopped
  dalbo times [--project p] [--task t]   task times by project across every recorded run
  dalbo verdict               pass or fail for moon's last run
  dalbo exceptions            every package's exceptions, with their reasons
  dalbo hooks install         point git at the repo's tracked hooks (.githooks/)
  dalbo skills install        link dalbo's agent skills (dalbo-init, …) into .claude/skills/
  dalbo candidate --message "<one line>" <branch>... [--worktree <folder>] [--author <you>]
                             build the merge onto main as git objects, check it in the merge worktree
  dalbo land [--worktree <folder>] [--author <you>]   fast-forward main to the checked candidate
                             (each attempt, stage and landing is on record: dalbo report merges)

${REPORT_USAGE}
${COORD_USAGE}
${BELIEF_USAGE}

  store: [--store sqlite|evolu] [--author <agent>] [--relay <ws url>]
         sqlite (the default) is one file every agent shares; evolu gives each --author its own
         database, synced through \`dalbo relay\`. --author is required with evolu.`;

const allWords = object({ force: flagged("--force"), ...storeWords });

const runAll = taking(allWords, USAGE, async (ctx, asked, cwd) => {
  return settle(
    ctx,
    await checkAll(ctx, cwd, { force: asked.force === true, store: storeOf(asked) }),
    (checked) => {
      ctx.print(renderCache(checked.cache));
      ctx.print(renderVerdict(checked.verdict));
      return verdictPassed(checked.verdict) ? PASSED : CHECK_FAILED;
    },
  );
});

const namesAStore = (args: StoreArgs): boolean =>
  args.store !== undefined || args.author !== undefined || args.relay !== undefined;

const factsWords = or(
  command(
    "write",
    object({
      asked: constant("write"),
      json: option("--json", string({ metavar: "JSON" })),
      ...storeWords,
    }),
  ),
  command(
    "list",
    object({
      asked: constant("list"),
      type: optional(argument(string({ metavar: "TYPE" }))),
      ...storeWords,
    }),
  ),
);

const runFacts = taking(factsWords, USAGE, async (ctx, asked, cwd) => {
  if (asked.asked === "write") {
    return settle(ctx, await writeFacts(ctx, cwd, storeOf(asked), asked.json), (written) => {
      ctx.print(
        `dalbo: wrote ${String(written.written)} facts, ${String(written.skipped)} already there`,
      );
      return PASSED;
    });
  }
  return settle(ctx, await listFacts(ctx, cwd, storeOf(asked), asked.type), (facts) => {
    for (const fact of facts) {
      ctx.print(JSON.stringify(fact));
    }
    return PASSED;
  });
});

const relayWords = object({ port: valued("--port", "PORT") });

const runRelay = taking(relayWords, USAGE, async (ctx, asked, cwd) => {
  return settle(
    ctx,
    await serveRelay(
      ctx,
      cwd,
      (url) => {
        ctx.print(`dalbo relay: serving ${url} until stopped (Ctrl-C)`);
      },
      asked.port,
    ),
    () => PASSED,
  );
});

const candidateWords = object({
  message: option("--message", string({ metavar: "LINE" })),
  branches: multiple(argument(string({ metavar: "BRANCH" })), {
    min: 1,
    errors: { tooFew: message`name a branch to merge` },
  }),
  worktree: valued("--worktree", "FOLDER"),
  author: valued("--author", "AGENT"),
});

const runCandidate = taking(candidateWords, USAGE, async (ctx, asked, cwd) => {
  return settle(ctx, await candidate(ctx, cwd, asked), (built) => {
    ctx.print(
      `dalbo candidate ✓: ${asked.branches.join(" + ")} built and checked in ${duration(built.checkMs)}; land it from main's folder with: pnpm land`,
    );
    return PASSED;
  });
});

const landWords = object({
  worktree: valued("--worktree", "FOLDER"),
  author: valued("--author", "AGENT"),
});

const runLand = taking(landWords, USAGE, async (ctx, asked, cwd) => {
  return settle(ctx, await land(ctx, cwd, asked.worktree, asked.author), (landed) => {
    ctx.print(`dalbo land ✓: main is now ${short(landed.main)}: ${landed.line}`);
    return PASSED;
  });
});

const runWords = object({ check: argument(string({ metavar: "CHECK" })) });

const runOne = taking(runWords, USAGE, async (ctx, asked, cwd) => {
  const check = checkNameSchema.safeParse(asked.check);
  if (!check.success) {
    ctx.print(`dalbo: unknown check "${asked.check}"\n${USAGE}`);
    return UNABLE;
  }
  return settle(ctx, await runCheck(ctx, { dir: cwd, check: check.data }), (result) => {
    ctx.print(renderResult(result));
    return result.status === "fail" ? CHECK_FAILED : PASSED;
  });
});

const runsWords = object({ running: flagged("--running"), ...storeWords });
const smellsWords = object({ project: valued("--project", "PROJECT"), ...storeWords });
const recordWords = object(storeWords);
const timesWords = object({
  project: valued("--project", "PROJECT"),
  task: valued("--task", "TASK"),
});
const nothing = object({});
const hooksWords = command("install", object({}));
const skillsWords = command("install", object({}));

const HANDLERS: Readonly<Record<string, Handler>> = {
  ...COORD_HANDLERS,
  ...SLICE_HANDLERS,
  ...AREA_HANDLERS,
  ...SLOT_HANDLERS,
  ...BELIEF_HANDLERS,
  ...REPORT_HANDLERS,
  all: runAll,
  runs: taking(runsWords, USAGE, async (ctx, asked, cwd) => {
    const running = asked.running === true;
    return settle(ctx, await listRuns(ctx, cwd, storeOf(asked), running), (runs) => {
      ctx.print(running && runs.length === 0 ? "dalbo: nothing running" : renderRuns(runs));
      return PASSED;
    });
  }),
  smells: taking(smellsWords, USAGE, async (ctx, asked, cwd) =>
    settle(ctx, await listSmells(ctx, cwd, storeOf(asked), asked.project), (projects) => {
      ctx.print(renderSmells(projects));
      return PASSED;
    }),
  ),
  run: runOne,
  candidate: runCandidate,
  land: runLand,
  facts: runFacts,
  relay: runRelay,
  record: taking(recordWords, USAGE, async (ctx, asked, cwd) => {
    const store = storeOf(asked);
    return settle(ctx, await record(ctx, cwd, namesAStore(store) ? store : undefined), (data) => {
      const facts =
        data.facts === undefined ? "" : `, and ${String(data.facts)} new facts to the store`;
      ctx.print(`dalbo: recorded ${String(data.rows)} task runs to ${data.file}${facts}`);
      ctx.print(renderCache(data.cache));
      return PASSED;
    });
  }),
  times: taking(timesWords, USAGE, async (ctx, asked, cwd) =>
    settle(ctx, await times(ctx, cwd, asked), (rows) => {
      ctx.print(renderTimes(rows));
      return PASSED;
    }),
  ),
  verdict: taking(nothing, USAGE, async (ctx, _asked, cwd) =>
    settle(ctx, await verdict(ctx, cwd), (data) => {
      ctx.print(renderVerdict(data));
      return verdictPassed(data) ? PASSED : CHECK_FAILED;
    }),
  ),
  exceptions: taking(nothing, USAGE, async (ctx, _asked, cwd) =>
    settle(ctx, await exceptions(ctx, cwd), (all) => {
      ctx.print(renderExceptions(all));
      return PASSED;
    }),
  ),
  skills: taking(skillsWords, USAGE, async (ctx, _asked, cwd) =>
    settle(ctx, await installSkills(ctx, cwd), ({ linked, already, into }) => {
      for (const name of linked) {
        ctx.print(`dalbo: linked ${name} into ${into}`);
      }
      for (const name of already) {
        ctx.print(`dalbo: ${name} is already in ${into}`);
      }
      return PASSED;
    }),
  ),
  hooks: taking(hooksWords, USAGE, async (ctx, _asked, cwd) =>
    settle(ctx, await installHooks(ctx, cwd), ({ path, changed }) => {
      ctx.print(`dalbo: git hooks ${changed ? "now" : "already"} run from ${path}/`);
      return PASSED;
    }),
  ),
};

/** Every command dalbo takes, by its first word. */
export const COMMANDS: readonly string[] = Object.keys(HANDLERS);

/** dalbo's command line: parses arguments, calls a command, renders its result, returns an exit code. */
export const runCli = (ctx: Context, args: readonly string[], cwd: string): Promise<number> => {
  const [first, ...others] = args;
  const [name, rest] =
    first === undefined || first.startsWith("--") ? ["all", args] : [first, others];
  const handler = HANDLERS[name];
  if (handler === undefined) {
    ctx.print(USAGE);
    return Promise.resolve(name === "help" ? PASSED : UNABLE);
  }
  return handler(ctx, rest, cwd);
};
