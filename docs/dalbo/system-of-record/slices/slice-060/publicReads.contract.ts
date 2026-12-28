import { type Inferred, nonEmptyFreeText } from "dalbo-brands";
import {
  agentSchema,
  type Agent,
  type DalboFacts,
  type ShortHolds,
  type FilePath,
  type RelayAddress,
  type Repo,
  type RepoId,
} from "dalbo-facts";
import { z } from "zod";
import type { Context } from "#src/adapters/ports.ts";
import type { CommandResult } from "#src/commands/result.ts";

/**
 * slice-060, public reads: a command that only reads runs without saying who you are (devalbo, 2026-12-27: "maybe we should support "public reads" as a dalbo feature"). By
 * cl-albo1, 2026-12-28, the fifth version: a no is why it isn't a public read, as `relay` is none and needs no name. In `packages/dalbo/src/commands/publicRead/`.
 *
 * **A public read has no side effects** (devalbo: "reads with side effects shouldn't be part of the "public reads""): run by no one it leaves every file as it was, and holds
 * nobody up. "Public" is that no name is needed on this computer. It isn't open to the network.
 */

/** Who a command runs as. **No one is said as no one: never a made-up name, and never somebody's.** */
export const runBySchema = z.discriminatedUnion("is", [
  z.strictObject({ is: z.literal("agent"), agent: agentSchema }),
  z.strictObject({ is: z.literal("no-one") }),
]);
export type RunBy = Inferred<typeof runBySchema>;

/**
 * `--author`, else `DALBO_AUTHOR`, else no one. A `DALBO_AUTHOR` that's set and isn't an agent is `VALUE_INVALID`, as now: a name got wrong isn't no name. Asked by
 * public reads alone; every other command asks `authorOf`, and is `AUTHOR_REQUIRED` with none.
 */
export type RunByOf = (ctx: Context, given: Agent | null) => CommandResult<RunBy>;

/**
 * What a public read is given of the store: slice-033c's `readOnly`, every kind it names as of one moment. **It has no way to write,** so one that does doesn't compile. `list` isn't here: a
 * kind at a time, they'd be read at different moments again (cl-ops1/963#1). **`begins: "after-the-write-under-way"` is taken as `now` for no one,** since it waits at the lock.
 */
export type PublicStore = Pick<ShortHolds<DalboFacts>, "readOnly">;

/**
 * What a store is given in place of its lock when it's opened for no one. **Whatever would take the lock then has none to take, and doesn't compile till it says what it does
 * instead:** it looks again for as long as any command waits, and is then `STORE_LOCKED`.
 *
 * **What SQLite does by itself isn't held by this:** for no one its file is opened read only, and an Evolu database is never opened itself, but a copy, and only where Evolu is the one store (Design 8).
 */
export interface NoLock {
  readonly is: "no-lock";
}

/** What a public read is told of where it runs. It has no `me`: one that needs a name isn't a public read. */
export interface PublicReader {
  readonly runBy: RunBy;
  readonly repo: Repo;
  readonly repoId: RepoId;
  readonly root: FilePath;
}

export interface PublicReadArgs {
  readonly author: Agent | null;
  readonly relay: RelayAddress | null;
}

/**
 * How a public read opens the store. Run by an agent, it's opened as it is today, sync and all. Run by no one, SQLite's and the JSON store are read, or a copy of every author's Evolu database where that's the one store; none is
 * made, and no relay is asked, so it reads what's on this computer: `relay` given then is `AUTHOR_REQUIRED`, since a sync is an author's. **It takes no lock and
 * finishes no write that was stopped:** one half there is looked at again for as long as any command waits, and is then `STORE_LOCKED`. The stores are compared either way, and
 * refused `STORE_PARITY` where they differ.
 */
export type WithPublicRead = <T>(
  ctx: Context,
  from: FilePath,
  args: PublicReadArgs,
  body: (store: PublicStore, reader: PublicReader) => Promise<CommandResult<T>>,
) => Promise<CommandResult<T>>;

/**
 * In every command's entry in the catalog, `"publicRead"`: yes, or no and why, in words. **It's never left out**, so a new command isn't read by the catalog till somebody has
 * said. The why is for people: nothing sorts by it (devalbo, 2026-12-27: "i don't know that i want to build an ontology for side effects").
 */
export const publicReadSchema = z.discriminatedUnion("is", [
  z.strictObject({ is: z.literal("yes") }),
  z.strictObject({ is: z.literal("no"), why: nonEmptyFreeText("why it isn't a public read") }),
]);
export type PublicRead = Inferred<typeof publicReadSchema>;
