import type { Inferred } from "dalbo-brands";
import type { Context, FilePath } from "../../adapters/ports.ts";
import type { CommandResult } from "../../commands/result.ts";
import type { timestampSchema } from "../../facts/kinds/brands.ts";
import type { Agent } from "../../facts/sliceSchema.ts";
import type { MessagePage, SlikRows, slikNamedSchema } from "../../pages/sliks.ts";
import type { SliceRows } from "./changed.ts";

/**
 * slice-012e's contract as code (devalbo, 2026-12-21: "ideally, the contracts would be commits to the shared/starting
 * branch"; "Code stubs + md"): the exposed functions' signatures and the structures they give, types alone, so it
 * typechecks and runs nothing. The build implements each as `export const <name>: <Type> = …`, and its zod schema
 * beside it is held to the structure here by a type assertion. Changed only through the slice's owner, as the
 * contract's `.md` is; done well, never (devalbo: "if the job was done well, those contract files wouldn't be
 * changed (but it's ok to change them as clankers learn more about problem/testing it)").
 */

type SlikNamed = Inferred<typeof slikNamedSchema>;

/** Every message's writer and addressee and every slice's owner, once each, byte order, `nobody` left out (8, 13). */
export type AgentsOf = (rows: SlikRows, slices: SliceRows) => readonly Agent[];

/** `inbox --unread`'s structure: an agent with unseen messages, its count, its oldest (answer 8). */
export interface UnreadLine {
  readonly agent: Agent;
  readonly count: number;
  readonly oldest: SlikNamed & { readonly at: Inferred<typeof timestampSchema> };
}
export type Unread = readonly UnreadLine[];
export type UnreadOf = (rows: SlikRows, slices: SliceRows) => Unread;

/** `sliks`' filters, names only (Design 2); `unseen` and `owed` need `to`, refused at the mount. */
export interface SliksFilter {
  readonly from: Agent | null;
  readonly to: Agent | null;
  readonly unseen: boolean;
  readonly owed: boolean;
}

/** `sliks`' structure: each message kept, oldest first, its page and whether it's a request. */
export interface ListedMessage {
  readonly page: MessagePage;
  readonly request: boolean;
}
export type Listed = readonly ListedMessage[];
export type ListedOf = (rows: SlikRows, filter: SliksFilter) => Listed;

/** `status`' message part: each agent `agentsOf` names, its counts; `--agent` is the mount's (answer 16). */
export interface StandingLine {
  readonly agent: Agent;
  readonly unseen: number;
  readonly owed: number;
}
export type Standing = readonly StandingLine[];
export type StandingOf = (rows: SlikRows, slices: SliceRows) => Standing;

/**
 * Behind `ctx.files`: `root` the repo's, as `boxRefusal`'s is, the JSON store's root found from its config; every box
 * under it, `held` the `<writer>/<N>` with a row; the first box by
 * agent in byte order with a `msg-<N>.md` not held, its lowest such `N`, refused `BOX_NOT_IMPORTED`; null with no JSON
 * store or no boxes (answers 9, 15). Called right after `slikRowsIn`; `tx` gives its own.
 */
export type BoxesRefusal = (
  ctx: Context,
  root: FilePath,
  held: readonly SlikNamed[],
) => Promise<CommandResult<never> | null>;
