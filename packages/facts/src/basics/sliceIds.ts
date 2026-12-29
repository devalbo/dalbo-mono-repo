import { counted, defaultBranded, type Inferred } from "dalbo-brands";
import { z } from "zod";
import { PURPOSES, type Purpose, type SliceId, sliceIdSchema } from "#src/kinds/brands.ts";

/**
 * Slice ids, as bfg-mono-repo numbers its work items: `slice-` and three digits for a top-level
 * slice (`slice-273`), never reused; then one level more for each step down, alternating one letter
 * and one number (devalbo, 2026-12-05): `slice-273c` is slice-273's third child, `slice-273c2` that
 * child's second, then `slice-273c2a`, `slice-273c2a1`. A number level may pass 9 (`slice-273c12`)
 * and never starts with 0. A child takes the other kind from its parent's last level.
 *
 * So an id says where the slice sits, and its parent is its id less its last level. Every id these
 * take and give is a `SliceId`: what they build is parsed back into one before it's handed on.
 *
 * A purpose subslice is one step down, after a dot (`slice-003a1.verification`; slice-003a2a,
 * Design 6): its parent the slice, its depth one more, its first child after a dot again
 * (`slice-003a1.verification.a`), the levels then going on as any slice's. Its letters are a word,
 * never levels.
 */

/** One level: a letter, or a number. */
const LEVEL = /[a-z]|[1-9]\d*/gu;

/** A slice id's last level: one letter, or the number at its end. */
const LAST_LEVEL = /(?:[a-z]|[1-9]\d*)$/u;

/** The letters a child can take, in order. */
export const LETTERS = z.enum([
  "a",
  "b",
  "c",
  "d",
  "e",
  "f",
  "g",
  "h",
  "i",
  "j",
  "k",
  "l",
  "m",
  "n",
  "o",
  "p",
  "q",
  "r",
  "s",
  "t",
  "u",
  "v",
  "w",
  "x",
  "y",
  "z",
]).options;

/** What follows `slice-`: the top-level number, then the levels below it. */
const PREFIX = "slice-".length;

/** The purpose an id has, or is under: null for a slice with none. */
export const purposeOf = (id: SliceId): Purpose | null =>
  PURPOSES.find((purpose) => id.includes(`.${purpose}`)) ?? null;

/** The levels under a purpose, or under a top-level number, as they're written: none is empty. */
const levelsSchema = defaultBranded("SliceLevels", z.string()).schema();
type SliceLevels = Inferred<typeof levelsSchema>;
const topSchema = counted("a top-level slice's number", z.int().nonnegative());
const depthSchema = counted("steps down from the top", z.int().nonnegative());
type Depth = Inferred<typeof depthSchema>;

interface Split {
  readonly slice: SliceId;
  readonly purpose: Purpose | null;
  readonly under: SliceLevels;
}

/** An id split at its purpose: the slice it's under, the purpose, and the levels under that. */
const splitOf = (id: SliceId): Split => {
  const purpose = purposeOf(id);
  if (purpose === null) {
    return { slice: id, purpose, under: levelsSchema.parse("") };
  }
  const at = id.indexOf(`.${purpose}`);
  return {
    slice: sliceIdSchema.parse(id.slice(0, at)),
    purpose,
    under: levelsSchema.parse(id.slice(at + purpose.length + 2)),
  };
};

/** How many levels a run of them holds. */
const levelsIn = (levels: SliceLevels): Depth => [...levels.matchAll(LEVEL)].length;

interface Parts {
  readonly top: Inferred<typeof topSchema>;
  readonly levels: Depth;
}

/** The top-level number, and how many levels below it, a purpose counted as one. */
const partsOf = (id: SliceId): Parts => {
  const { slice, purpose, under } = splitOf(id);
  const rest = slice.slice(PREFIX);
  const below = levelsSchema.parse(rest.replace(/^\d+/u, ""));
  return {
    top: Number(rest.replace(/\D.*$/u, "")),
    levels: levelsIn(below) + (purpose === null ? 0 : 1) + levelsIn(under),
  };
};

/**
 * A slice's parent, read from its id: null for a top-level slice. A purpose subslice's is the slice
 * it's for; its first children's, the purpose subslice.
 */
export const parentOf = (id: SliceId): SliceId | null => {
  const { slice, purpose, under } = splitOf(id);
  if (purpose === null) {
    return partsOf(id).levels === 0 ? null : sliceIdSchema.parse(id.replace(LAST_LEVEL, ""));
  }
  if (under === "") {
    return slice;
  }
  const up = under.replace(LAST_LEVEL, "");
  return sliceIdSchema.parse(up === "" ? `${slice}.${purpose}` : `${slice}.${purpose}.${up}`);
};

/** How deep a slice sits: 0 for a top-level slice, 1 for its children, and so on. */
export const depthOf = (id: SliceId): Depth => partsOf(id).levels;

/**
 * The purpose a purpose subslice is for, its id ending in it (`slice-001.verification`); null for
 * any other, a slice under one included (`slice-001.verification.a`), which has a plan of its own.
 */
export const purposeSubsliceOf = (id: SliceId): Purpose | null => {
  const purpose = purposeOf(id);
  return purpose !== null && id.endsWith(`.${purpose}`) ? purpose : null;
};

/** A slice's purpose subslice: null under a purpose already, whose children inherit it. */
export const purposeChild = (parent: SliceId, purpose: Purpose): SliceId | null =>
  purposeOf(parent) === null ? sliceIdSchema.parse(`${parent}.${purpose}`) : null;

/** The next top-level id: one more than the highest number any slice has had. */
export const nextTopId = (known: Iterable<SliceId>): SliceId => {
  const numbers = [...known].map((id) => partsOf(id).top);
  return sliceIdSchema.parse(`slice-${String(Math.max(0, ...numbers) + 1).padStart(3, "0")}`);
};

/**
 * A parent's next child, the other kind from the parent's last level: under a number (a top-level
 * slice, or `slice-273c2`), its first letter not yet taken, and null once all 26 are; under a
 * letter, its first number not yet taken, from 1, without end. Under a purpose subslice itself, a
 * letter after a dot, as under a number.
 */
export const nextChildId = (parent: SliceId, known: ReadonlySet<SliceId>): SliceId | null => {
  const { purpose, under } = splitOf(parent);
  const purposeItself = purpose !== null && under === "";
  // One number more than the ids there are, so one of them isn't taken.
  const levels =
    !purposeItself && /[a-z]$/u.test(parent)
      ? Array.from({ length: known.size + 1 }, (_, at) => String(at + 1))
      : LETTERS.map((letter) => `${purposeItself ? "." : ""}${letter}`);
  return (
    levels.map((level) => sliceIdSchema.parse(`${parent}${level}`)).find((id) => !known.has(id)) ??
    null
  );
};

/** The folder a slice's rows are in: a purpose subslice's are its slice's (slice-003a3, Design 2, chosen 4). */
export const sliceFolderOf = (slice: SliceId): SliceId =>
  (purposeSubsliceOf(slice) === null ? null : parentOf(slice)) ?? slice;
