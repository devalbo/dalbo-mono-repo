import type { FactOf, FactSchemas, FactType } from "#src/schema.ts";
import type { StoreLockedOf } from "#src/basics/lockTiming.ts";
import type { Timestamp } from "#src/kinds/brands.ts";
import type { RowsRead } from "#src/stores/readings.ts";
import type { Before, Reading } from "#src/stores/shortHolds.ts";

/**
 * slice-049, messages' seam: a signed write as a part hands it over, never made by the part itself. By cl-albo1, 2026-12-29, the first
 * version. In `packages/facts/src/stores/commands/`, with `shortHolds.ts` moved beside it. `dalbo`'s `SignedCommand` is this shape, with its own refusal: it becomes a name for it.
 */

/** What a part answers: what was asked for, or why not, by a type of the part's own. `CommandResult` is this with `CommandError`. */
export type Answered<T, R> =
  | { readonly success: true; readonly data: T }
  | { readonly success: false; readonly error: R };

/** Facts to write together, or none, and what making them worked out, for after they're written. */
export interface HandedMade<S extends FactSchemas<S>, E> {
  readonly facts: readonly [FactOf<S>, ...(readonly FactOf<S>[])] | null;
  readonly extra: E;
}

/** What one write is made of, each named. */
export interface Handing {
  /** Who runs it, and whatever else the giver says of where. */
  readonly who: unknown;
  /** What's read before the rows. */
  readonly first: unknown;
  /** What `before` hands to `decide`. */
  readonly found: unknown;
  readonly extra: unknown;
  readonly refusal: unknown;
}

/** What was read, with no lock. */
export interface HandedRead<S extends FactSchemas<S>, T extends FactType<S>, H extends Handing> {
  readonly who: H["who"];
  readonly rows: RowsRead<S, T>;
  readonly first: H["first"];
}

/** What it decides by, under the lock: every row there is by then, and the time they're written with. */
export interface HandedDeciding<
  S extends FactSchemas<S>,
  T extends FactType<S>,
  H extends Handing,
> extends HandedRead<S, T, H> {
  readonly at: Timestamp;
  readonly found: H["found"];
}

/**
 * A write handed over: whoever has the store runs it. **What a row holds that rests on other rows, as a message's number, is made in `decide`
 * and nowhere else:** `before`'s rows may be old by then, and two running at once would take one number.
 */
export interface HandedWrite<
  S extends FactSchemas<S>,
  T extends FactType<S>,
  H extends Handing,
> extends Pick<Reading<S, T, H["first"]>, "begins" | "kinds"> {
  readonly first: (who: H["who"]) => Promise<H["first"]>;
  /** With no lock: it may show, refuse, and take its time. */
  readonly before: (
    read: HandedRead<S, T, H>,
  ) => Promise<Answered<Before<H["found"], HandedMade<S, H["extra"]>>, H["refusal"]>>;
  /** Under the lock: decided again by every row there is. It prints nothing, and asks no file and no git. */
  readonly decide: (
    read: HandedDeciding<S, T, H>,
  ) => Promise<Answered<HandedMade<S, H["extra"]>, H["refusal"]>>;
  /** What's said where `before` showed something and the lock then wasn't had; null, as for any command. */
  readonly heldOff: ((locked: StoreLockedOf, found: H["found"]) => H["refusal"]) | null;
}
