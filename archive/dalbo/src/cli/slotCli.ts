import { listCategories, listSlots, setSlots } from "../commands/slotList.ts";
import { claimingOf, claimSlot, releaseSlot } from "../commands/slots.ts";
import { argument, command, constant, longestMatch, object, string } from "@optique/core";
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
import { COORD_USAGE, wrote } from "./coord.ts";
import { renderCategories, renderClaimed, renderSlots, shortId } from "./renderCoord.ts";

/** Slots and locks: `dalbo slots`, `claim` and `release`. */

const slotsWords = longestMatch(
  command(
    "set",
    object({
      asked: constant("set"),
      resource: argument(string({ metavar: "RESOURCE" })),
      slots: argument(string({ metavar: "N" })),
      note: valued("--note", "TEXT"),
      ...storeWords,
    }),
  ),
  command("categories", object({ asked: constant("categories"), ...storeWords })),
  object({ asked: constant("list"), ...storeWords }),
);

const runSlots = taking(slotsWords, COORD_USAGE, async (ctx, asked, cwd) => {
  const store = storeOf(asked);
  if (asked.asked === "set") {
    const given = { resource: asked.resource, slots: asked.slots, note: asked.note };
    return wrote(ctx, `${asked.resource} set`, await setSlots(ctx, cwd, store, given));
  }
  if (asked.asked === "categories") {
    return settle(ctx, await listCategories(ctx, cwd, store), (views) => {
      ctx.print(renderCategories(views));
      return PASSED;
    });
  }
  return settle(ctx, await listSlots(ctx, cwd, store), (views) => {
    ctx.print(renderSlots(views));
    return PASSED;
  });
});

const claimWords = object({
  resource: argument(string({ metavar: "RESOURCE" })),
  wait: flagged("--wait"),
  timeout: valued("--timeout", "SECONDS"),
  every: valued("--every", "SECONDS"),
  forMinutes: valued("--for", "MINUTES"),
  pid: valued("--pid", "PID"),
  note: valued("--note", "TEXT"),
  ...storeWords,
});

const runClaim = taking(claimWords, COORD_USAGE, async (ctx, asked, cwd) => {
  const { resource, timeout, every, forMinutes, pid, note } = asked;
  const claiming = claimingOf({
    resource,
    wait: asked.wait === true,
    timeout,
    every,
    forMinutes,
    pid,
    note,
  });
  if (!claiming.success) {
    return refuse(ctx, claiming.error);
  }
  const ask = {
    ...claiming.data,
    onWait: (holders: readonly string[]) => {
      ctx.print(`dalbo: waiting for ${claiming.data.resource}, held by ${holders.join(", ")}`);
    },
  };
  return settle(ctx, await claimSlot(ctx, cwd, storeOf(asked), ask), (claimed) => {
    ctx.print(renderClaimed(claimed));
    return claimed.claim === null ? CHECK_FAILED : PASSED;
  });
});

const releaseWords = object({
  target: argument(string({ metavar: "CLAIM-OR-RESOURCE" })),
  ...storeWords,
});

/** The slot commands, for main's table. */
export const SLOT_HANDLERS: Readonly<Record<string, Handler>> = {
  slots: runSlots,
  claim: runClaim,
  release: taking(releaseWords, COORD_USAGE, async (ctx, asked, cwd) => {
    return settle(ctx, await releaseSlot(ctx, cwd, storeOf(asked), asked.target), (ids) => {
      ctx.print(`dalbo: released ${ids.map((id) => shortId(id)).join(", ")}`);
      return PASSED;
    });
  }),
};
