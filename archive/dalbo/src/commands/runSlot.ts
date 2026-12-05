import type { Context } from "../adapters/ports.ts";
import { inStore } from "./facts.ts";
import { type CommandResult, failed } from "./result.ts";
import { governing } from "./slotView.ts";
import { claimIn } from "./slots.ts";

/** The resource whose slots `dalbo all` waits for, when it's defined. */
export const RUN_RESOURCE = "run";

/** An agent's name from a folder's: lowercase, dashes for anything else. */
export const agentNameOf = (folder: string): string =>
  folder
    .toLowerCase()
    .replaceAll(/[^a-z0-9-]+/gu, "-")
    .replace(/^-+/u, "")
    .slice(0, 31) || "dalbo";

/** A named slot to hold around some work. */
export interface SlotHold {
  /** Its name: any name is a resource; one never defined is a lock (one slot). */
  readonly resource: string;
  readonly holder: string;
  /** On the claim, for `dalbo slots`: what it's held for. */
  readonly note: string;
  /** Hold it only once it's defined (`dalbo slots set`); otherwise run without it. */
  readonly onlyIfDefined: boolean;
}

/** How long to wait in line for a slot, and how often to look. */
const WAIT_MS = 3_600_000;
const EVERY_MS = 5000;

/**
 * Runs `body` holding a slot on `hold.resource`: it waits in line up to an hour, the claim lives
 * while this process does, and it's given back after `body`, however that ends. Slots are named
 * resources in the machine's store, so any work can be kept to one at a time (or n) by name.
 */
export const withSlot = async <T>(
  ctx: Context,
  root: string,
  hold: SlotHold,
  body: () => Promise<CommandResult<T>>,
): Promise<CommandResult<T>> => {
  const { resource, holder } = hold;
  const choice = { kind: "sqlite", author: holder } as const;
  const claimed = await inStore(ctx, root, choice, async (store) => {
    const defined = governing(await store.list("resource"), resource) !== undefined;
    return defined || !hold.onlyIfDefined
      ? claimIn(ctx, store, {
          resource,
          holder,
          pid: ctx.env.pid,
          leaseMs: null,
          waitMs: WAIT_MS,
          everyMs: EVERY_MS,
          note: hold.note,
          onWait: (holders) => {
            ctx.print(`dalbo: waiting for ${resource}, held by ${holders.join(", ")}`);
          },
        })
      : undefined;
  });
  if (claimed === undefined) {
    return body();
  }
  const { claim } = claimed;
  if (claim === null) {
    return failed(
      "SLOT_BUSY",
      `${resource} didn't come free in an hour: held by ${claimed.holders.join(", ")}`,
    );
  }
  try {
    return await body();
  } finally {
    await inStore(ctx, root, choice, async (store) => {
      await store.write([
        { type: "release", claim, by: holder, at: new Date(ctx.now()).toISOString() },
      ]);
    });
  }
};

/** `dalbo all`'s hold: one of the `run` resource's slots, when it's defined. */
export const withRunSlot = <T>(
  ctx: Context,
  root: string,
  holder: string,
  body: () => Promise<CommandResult<T>>,
): Promise<CommandResult<T>> =>
  withSlot(
    ctx,
    root,
    { resource: RUN_RESOURCE, holder, note: "dalbo all", onlyIfDefined: true },
    body,
  );
