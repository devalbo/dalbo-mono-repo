import { counted, defaultBranded, type Inferred } from "dalbo-brands";
import { type FileText } from "dalbo-facts";
import { z } from "zod";

/**
 * How hard the stress cases press (slice-031e): how many real dalbos are at one store together, in `stress.json`, or
 * `DALBO_STRESS_AT_ONCE` for one run. Neither there, or either wrong, is refused: no number is assumed here.
 */
export const countSchema = counted("dalbos at once, or messages", z.int().nonnegative());
export type Count = Inferred<typeof countSchema>;
export const dalbosAtOnceSchema = defaultBranded("DalbosAtOnce", z.int().min(2)).schema();
export type DalbosAtOnce = Inferred<typeof dalbosAtOnceSchema>;
/** STRESS-06's own (slice-033c, Design 15): a store as full as a repo's gets, and more dalbos at it than the others have. */
const fullStoreSchema = z.strictObject({
  rows: defaultBranded("FullStoreRows", z.int().positive()).schema(),
  dalbosAtOnce: dalbosAtOnceSchema,
  tries: defaultBranded("FullStoreTries", z.int().positive()).schema(),
});
export type FullStore = Inferred<typeof fullStoreSchema>;
const fileSchema = z.strictObject({
  dalbosAtOnce: dalbosAtOnceSchema,
  fullStore: fullStoreSchema.optional(),
});
const typedSchema = defaultBranded(
  "TypedAtOnce",
  z.string().regex(/^[1-9]\d*$/u, "a whole number, in digits"),
)
  .schema()
  .transform(Number)
  .pipe(dalbosAtOnceSchema);

const refused = (from: "stress.json" | "DALBO_STRESS_AT_ONCE", error: z.ZodError): Error =>
  new Error(`${from} doesn't say how many dalbos at once, 2 or more: ${z.prettifyError(error)}`);

const jsonOf = (text: FileText) => {
  try {
    return z.json().parse(JSON.parse(text));
  } catch {
    throw new Error("stress.json isn't JSON");
  }
};
const keptIn = (file: FileText) => {
  const read = fileSchema.safeParse(jsonOf(file));
  if (!read.success) throw refused("stress.json", read.error);
  return read.data;
};
/** What a variable of the shell's has: undefined where it isn't set. */
type Typed = NodeJS.ProcessEnv[keyof NodeJS.ProcessEnv];
const typedAs = (typed: NonNullable<Typed>): DalbosAtOnce => {
  const read = typedSchema.safeParse(typed);
  if (!read.success) throw refused("DALBO_STRESS_AT_ONCE", read.error);
  return read.data;
};

/** `file` is the file's text, and `typed` the variable's: null and undefined where there's none. A wrong file is refused either way. */
export const settingIn = (file: FileText | null, typed: Typed): DalbosAtOnce => {
  const kept = file === null ? null : keptIn(file).dalbosAtOnce;
  const setting = typed === undefined ? kept : typedAs(typed);
  if (setting === null)
    throw new Error("no stress.json and no DALBO_STRESS_AT_ONCE: how many dalbos at once?");
  return setting;
};

/** STRESS-06's setting, from the same file's text. Without one it's refused: no store is made smaller, nor left out. */
export const fullStoreIn = (file: FileText): FullStore => {
  const { fullStore } = keptIn(file);
  if (fullStore === undefined)
    throw new Error("stress.json has no fullStore: how full, how many dalbos and how many tries?");
  return fullStore;
};

/** A case needing more than the setting is refused: never made smaller, nor left out. */
export const enoughFor = (needs: Count, setting: DalbosAtOnce): void => {
  if (needs > setting)
    throw new Error(`the case runs ${needs} dalbos at once, and the setting is ${setting}`);
};

/**
 * That a case's dalbos were running together: `most` is the most there were at any moment of any try. Of the case and
 * not of each try, whose starts are up to 40 ms apart by its seed: one may fall short by chance, with nothing wrong.
 */
export const wereTogether = (most: Count, needs: Count): void => {
  if (most !== needs)
    throw new Error(
      `at most ${most} dalbos were at a store together, and the case is for ${needs}`,
    );
};
