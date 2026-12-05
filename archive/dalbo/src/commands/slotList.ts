import type { Context } from "../adapters/ports.ts";
import { plainly, type Signed, signAndWrite } from "./coord.ts";
import { type StoreArgs, withStore } from "./facts.ts";
import type { CommandResult } from "./result.ts";
import {
  type CategoryView,
  hereOf,
  type ResourceView,
  viewCategories,
  viewResources,
} from "./slotView.ts";
import { onSqlite, slotFacts } from "./slots.ts";

/** Looking at slots, and setting how many a resource or a category has. */

/** `dalbo slots`: every resource, its slots, who holds them and who waits. */
export const listSlots = (
  ctx: Context,
  from: string,
  args: StoreArgs,
): Promise<CommandResult<readonly ResourceView[]>> =>
  withStore(ctx, from, onSqlite(args), async (store) =>
    viewResources(await slotFacts(store), hereOf(ctx)),
  );

/** `dalbo slots categories`: each category of things to lock, its slots each, and what it guards. */
export const listCategories = (
  ctx: Context,
  from: string,
  args: StoreArgs,
): Promise<CommandResult<readonly CategoryView[]>> =>
  withStore(ctx, from, onSqlite(args), async (store) => viewCategories(await slotFacts(store)));

/**
 * `dalbo slots set <resource> <n>`: how many slots a resource has; 1 makes it a lock. Given as
 * `<category>:`, it sets every resource of the category that has no definition of its own.
 */
export const setSlots = (
  ctx: Context,
  from: string,
  args: StoreArgs,
  given: { readonly resource?: string; readonly slots?: string; readonly note?: string },
): Promise<CommandResult<Signed>> =>
  signAndWrite(
    ctx,
    from,
    onSqlite(args),
    plainly(({ at }) => ({
      type: "resource",
      resource: given.resource,
      slots: given.slots === undefined ? undefined : Number(given.slots),
      note: given.note ?? null,
      at,
    })),
  );
