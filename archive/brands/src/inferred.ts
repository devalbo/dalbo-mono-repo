import type { z } from "zod";

/**
 * A class whose instances are immutable already, which `DeepReadonly` keeps as it is, private
 * fields and all (rebuilding one as a plain object would lose them, and with them what it is). A
 * class says so in its type alone: `declare readonly "~immutable": true;`.
 */
interface Immutable {
  readonly "~immutable": true;
}

/**
 * A value readonly all the way down (the user, 2026-11-17, on zod's own `.readonly()`: "i'd be
 * worried that schemas might get linked and not be the deepest at some point"): each field and
 * list readonly, at every depth, whatever schemas made it. Primitives, branded text and numbers,
 * functions, bytes, dates and immutable classes stay as they are, as does `unknown`, which holds
 * nothing to make readonly until it's read; maps and sets become their readonly kinds. Types only:
 * nothing is frozen when it runs.
 */
type DeepReadonly<T> = unknown extends T
  ? T
  : T extends
        | string
        | number
        | boolean
        | bigint
        | symbol
        | null
        | undefined
        | ((...args: readonly never[]) => unknown)
        | ArrayBufferView
        | Date
        | Immutable
    ? T
    : T extends ReadonlyMap<infer K, infer V>
      ? ReadonlyMap<DeepReadonly<K>, DeepReadonly<V>>
      : T extends ReadonlySet<infer V>
        ? ReadonlySet<DeepReadonly<V>>
        : { readonly [K in keyof T]: DeepReadonly<T[K]> };

/** What `S`, a schema, reads a value as: its output, readonly all the way down. */
type Inferred<S extends z.ZodType> = DeepReadonly<z.output<S>>;

export type { DeepReadonly, Immutable, Inferred };
