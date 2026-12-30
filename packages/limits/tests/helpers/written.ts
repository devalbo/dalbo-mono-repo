import type { z } from "zod";
import type { mostSchema } from "#src/limitsApproved/limits.ts";
import type { Argv } from "#src/report.ts";

/** What a test writes before any schema has read it, right or wrong (slice-057b). */

/** Words: a path, a file's text, a name. */
export type Words = Argv[number];
export type Count = z.input<typeof mostSchema>;
/** An object's fields. */
export type Fields = Readonly<
  Record<PropertyKey, Words | Count | Readonly<Record<Words, Words>> | undefined>
>;
/** Anything a JSON file could hold. */
export type Json = z.core.util.JSONType;

/** Where a stand-in keeps each thing it was asked: a test's own list. */
export interface Keeps<T> {
  readonly push: (one: T) => void;
}

/** For a test that doesn't look at what was asked. */
export const keptNowhere = <T>(): Keeps<T> => ({ push: () => {} });
