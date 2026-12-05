import {
  argument,
  choice,
  command,
  constant,
  longestMatch,
  object,
  or,
  string,
} from "@optique/core";
import type { Context } from "../adapters/ports.ts";
import { ack, inbox, send, sent, thread, waitForMessages, waitingOf } from "../commands/comms.ts";
import type { Signed } from "../commands/coord.ts";
import type { CommandResult } from "../commands/result.ts";
import { handOff, listHandOffs, review, showHandOff } from "../commands/handOffs.ts";
import { listAgents, setAgent, setRole } from "../commands/team.ts";
import {
  CHECK_FAILED,
  flagged,
  type Handler,
  PASSED,
  refuse,
  settle,
  storeOf,
  storeWords,
  taking,
  valued,
} from "./args.ts";
import {
  renderAgents,
  renderHandOff,
  renderHandOffs,
  renderMessages,
  renderSigned,
  renderWaited,
} from "./renderCoord.ts";

export const COORD_USAGE = `coordination (every write is signed --author <you>; an id's first letters will do):
  dalbo slice add [<slice>] --name "<name>" [--parent <slice>] [--plan <path>]
                             no id: the next one (slice-NNN, or the parent's next child: a letter under a number, a number under a letter)
  dalbo slice assign <slice> <agent> [--note "<text>"]   who builds it
  dalbo slice set <slice> [--state <state>] [--owner <agent>] [--note "<text>"]
                             states: planned backlog building handed-off in-review completed dropped
  dalbo slice link <slice> (--waits-on <slice> | --affects <area>) [--remove]
  dalbo slice place <slice> [--before <slice>]   its place in the roadmap; last without --before
  dalbo slices [--state <state>] [--owner <agent>]   every slice now, the roadmap first in order
  dalbo roadmap [--agent <agent>]   the ordered slices still to do (an agent's own), each ready or blocked
  dalbo next [--agent <agent>]      the first ready slice on the roadmap
  dalbo area set <area> [--project <moon project>]... [--path <folder>]... [--principal <clanker>]
         [--note "<text>"]   an area of code; a file belongs to the most specific area holding it
  dalbo areas [--json]       each area, what it's made of, its principal and who's concerned
  dalbo agent set --state <state> [--slice s] [--branch b] [--note "<text>"]
                             states: building quick-running handed-off in-review paused idle
  dalbo agents                every agent: what it's doing, and its roles
  dalbo role grant|revoke <agent> <role>   recorded for all to see; nothing enforces it
  dalbo handoff --risk low|medium|high [--slice s] [--note "<text>"] [--branch b] [--head c]
         [--docs-only] [--words "<the user's words, dated>"] [--tests "<searched, run>"]
         [--merge-note "<conflicts, what lands first>"]
                             hand this folder's branch off at its head (full hash); needs a passing
                             dalbo all run at that commit, or --docs-only
  dalbo handoff show <hand-off>   one in full: its state, the diff against main, the areas it
                             changes, and whether its branch moved since
  dalbo review <hand-off> --verdict approved|changes-requested|rejected [--commit c] [--note "<text>"]
  dalbo handoffs [--open]     hand-offs and their latest verdicts
slots and locks (on this machine; held by --author <you>):
  dalbo slots [set <resource> <n> [--note "<text>"]]   each resource, its holders and waiters; or set its slots (1: a lock)
  dalbo slots categories      kinds of things to lock (worktree:<folder>, schema:<db>, port:<n>, …);
                             "slots set <category>: <n>" sets every resource of a category
  dalbo claim <resource> [--wait [--timeout 600] [--every 5]] [--for <minutes>] [--pid <n>] [--note "<text>"]
                             take a slot (an undefined resource is a lock); held for 60 minutes, or while --pid runs
  dalbo release <resource or claim>   give back your claims on a resource, or one claim by id
  (a resource named "run" makes dalbo all wait for one of its slots)
comms (reads and writes as --author <you>):
  dalbo comms send --to <agent|all> --body "<text>" [--slice s] [--reply-to <message>]
  dalbo comms inbox [--all]   messages you haven't acked; --all for every one to you
  dalbo comms ack <message> [--note "<text>"]
  dalbo comms wait [--timeout 600] [--every 5]   blocks until a message comes; exits 1 if none in time
  dalbo comms sent            your messages, and who has acked each
  dalbo comms thread <message>   a message's whole conversation`;

/** Prints what a write did, or why it couldn't. */
export const wrote = (ctx: Context, what: string, result: CommandResult<Signed>): number =>
  settle(ctx, result, (signed) => {
    ctx.print(renderSigned(what, signed));
    return PASSED;
  });

/** `--note <text>`, which many writes take. */
export const note = valued("--note", "TEXT");

const messageArg = argument(string({ metavar: "MESSAGE" }));

const commsWords = or(
  command(
    "send",
    object({
      asked: constant("send"),
      to: valued("--to", "AGENT"),
      body: valued("--body", "TEXT"),
      slice: valued("--slice", "SLICE"),
      replyTo: valued("--reply-to", "MESSAGE"),
      ...storeWords,
    }),
  ),
  command("ack", object({ asked: constant("ack"), message: messageArg, note, ...storeWords })),
  command("inbox", object({ asked: constant("inbox"), all: flagged("--all"), ...storeWords })),
  command("sent", object({ asked: constant("sent"), ...storeWords })),
  command("thread", object({ asked: constant("thread"), message: messageArg, ...storeWords })),
  command(
    "wait",
    object({
      asked: constant("wait"),
      timeout: valued("--timeout", "SECONDS"),
      every: valued("--every", "SECONDS"),
      ...storeWords,
    }),
  ),
);

/** A list of messages printed, or `none` when there are none. */
const listed =
  (ctx: Context, none: string) =>
  (messages: Parameters<typeof renderMessages>[0]): number => {
    ctx.print(renderMessages(messages, none));
    return PASSED;
  };

const runComms = taking(commsWords, COORD_USAGE, async (ctx, asked, cwd) => {
  const store = storeOf(asked);
  if (asked.asked === "send") {
    const { to, body, slice, replyTo } = asked;
    return wrote(ctx, "sent", await send(ctx, cwd, store, { to, body, slice, replyTo }));
  }
  if (asked.asked === "ack") {
    const given = { message: asked.message, note: asked.note };
    return wrote(ctx, "acked", await ack(ctx, cwd, store, given));
  }
  if (asked.asked === "inbox") {
    const all = asked.all === true;
    return settle(ctx, await inbox(ctx, cwd, store, all), listed(ctx, "dalbo: nothing waiting"));
  }
  if (asked.asked === "sent") {
    return settle(ctx, await sent(ctx, cwd, store), listed(ctx, "dalbo: nothing sent"));
  }
  if (asked.asked === "thread") {
    return settle(ctx, await thread(ctx, cwd, store, asked.message), listed(ctx, ""));
  }
  const waiting = waitingOf(asked.timeout, asked.every);
  if (!waiting.success) {
    return refuse(ctx, waiting.error);
  }
  return settle(ctx, await waitForMessages(ctx, cwd, store, waiting.data), (waited) => {
    ctx.print(renderWaited(waited));
    return waited.messages.length === 0 ? CHECK_FAILED : PASSED;
  });
});

const roleWords = object({
  action: argument(choice(["grant", "revoke"] as const, { metavar: "grant|revoke" })),
  agent: argument(string({ metavar: "AGENT" })),
  role: argument(string({ metavar: "ROLE" })),
  ...storeWords,
});

const agentWords = command(
  "set",
  object({
    state: valued("--state", "STATE"),
    slice: valued("--slice", "SLICE"),
    branch: valued("--branch", "BRANCH"),
    note,
    ...storeWords,
  }),
);

const handOffWords = longestMatch(
  command(
    "show",
    object({
      asked: constant("show"),
      id: argument(string({ metavar: "HAND-OFF" })),
      ...storeWords,
    }),
  ),
  object({
    asked: constant("send"),
    branch: valued("--branch", "BRANCH"),
    head: valued("--head", "COMMIT"),
    risk: valued("--risk", "low|medium|high"),
    slice: valued("--slice", "SLICE"),
    note,
    docsOnly: flagged("--docs-only"),
    words: valued("--words", "QUOTED"),
    tests: valued("--tests", "TEXT"),
    mergeNote: valued("--merge-note", "TEXT"),
    ...storeWords,
  }),
);

const reviewWords = object({
  handOff: argument(string({ metavar: "HAND-OFF" })),
  commit: valued("--commit", "COMMIT"),
  verdict: valued("--verdict", "VERDICT"),
  note,
  ...storeWords,
});

const handOffsWords = object({ open: flagged("--open"), ...storeWords });

/** The coordination commands, for main's table: comms, roles, agents, hand-offs and reviews. */
export const COORD_HANDLERS: Readonly<Record<string, Handler>> = {
  comms: runComms,
  role: taking(roleWords, COORD_USAGE, async (ctx, asked, cwd) => {
    const { action, agent, role } = asked;
    const done = action === "grant" ? "granted" : "revoked";
    const given = { action, agent, role };
    return wrote(ctx, `${role} ${done}`, await setRole(ctx, cwd, storeOf(asked), given));
  }),
  agent: taking(agentWords, COORD_USAGE, async (ctx, asked, cwd) => {
    const { state, slice, branch } = asked;
    const given = { state, slice, branch, note: asked.note };
    return wrote(ctx, "state set", await setAgent(ctx, cwd, storeOf(asked), given));
  }),
  agents: taking(object(storeWords), COORD_USAGE, async (ctx, asked, cwd) =>
    settle(ctx, await listAgents(ctx, cwd, storeOf(asked)), (views) => {
      ctx.print(renderAgents(views));
      return PASSED;
    }),
  ),
  handoff: taking(handOffWords, COORD_USAGE, async (ctx, asked, cwd) => {
    if (asked.asked === "show") {
      return settle(ctx, await showHandOff(ctx, cwd, storeOf(asked), asked.id), (detail) => {
        ctx.print(renderHandOff(detail));
        return PASSED;
      });
    }
    const { branch, head, risk, slice, words, tests, mergeNote } = asked;
    const given = {
      branch,
      head,
      risk,
      slice,
      note: asked.note,
      docsOnly: asked.docsOnly === true,
      words,
      tests,
      mergeNote,
    };
    return wrote(ctx, "handed off", await handOff(ctx, cwd, storeOf(asked), given));
  }),
  review: taking(reviewWords, COORD_USAGE, async (ctx, asked, cwd) => {
    const { handOff: id, commit, verdict } = asked;
    const given = { handOff: id, commit, verdict, note: asked.note };
    return wrote(ctx, "reviewed", await review(ctx, cwd, storeOf(asked), given));
  }),
  handoffs: taking(handOffsWords, COORD_USAGE, async (ctx, asked, cwd) =>
    settle(ctx, await listHandOffs(ctx, cwd, storeOf(asked), asked.open === true), (views) => {
      ctx.print(renderHandOffs(views));
      return PASSED;
    }),
  ),
};
