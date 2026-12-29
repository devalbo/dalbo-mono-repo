import type { z } from "zod";
import type { FieldValue } from "#src/basics/fieldValue.ts";
import type { Kinds } from "#src/kinds/all.ts";
import type { fieldNameSchema } from "#src/schema.ts";

/** A row's fields by name, as a writer would give them, before its kind's schema has read them: undefined, one it leaves out. */
export type RawFields = Readonly<Record<z.input<typeof fieldNameSchema>, FieldValue | undefined>>;

/** Some kinds' rows, each its raw fields. */
export type RawRows<K extends keyof Kinds> = Readonly<Record<K, RawFields>>;

/** What the rows hold that more than one of them names. */
export const AT = "2026-12-14T01:23:45.678Z";
export const REPO = "a5e9d7879587";
export const COMMIT = "0123456789abcdef0123456789abcdef01234567";
export const BLOB = "89abcdef0123456789abcdef0123456789abcdef";
export const ID = "MtHWG-7GbtnFuy2RgEN2Fw";
export const SLICE = "slice-003a2a";
export const BRANCH = "slice-003a2a-facts";
