import { defaultBranded, type Inferred } from "dalbo-brands";
import { z } from "zod";

/**
 * How hard the stress cases press (slice-031e): how many real dalbos are at one store together, in `stress.json`, or
 * `DALBO_STRESS_AT_ONCE` for one run. Neither there, or either wrong, is refused: no number is assumed here.
 */
export const dalbosAtOnceSchema = defaultBranded("DalbosAtOnce", z.int().min(2)).schema();
export type DalbosAtOnce = Inferred<typeof dalbosAtOnceSchema>;
const fileSchema = z.strictObject({ dalbosAtOnce: dalbosAtOnceSchema });
const typedSchema = z
  .string()
  .regex(/^[1-9]\d*$/u, "a whole number, in digits")
  .transform(Number)
  .pipe(dalbosAtOnceSchema);

const refused = (from: string, error: z.ZodError): Error =>
  new Error(`${from} doesn't say how many dalbos at once, 2 or more: ${z.prettifyError(error)}`);

const jsonOf = (text: string): unknown => {
  try {
    return JSON.parse(text);
  } catch {
    throw new Error("stress.json isn't JSON");
  }
};
const keptIn = (file: string): DalbosAtOnce => {
  const read = fileSchema.safeParse(jsonOf(file));
  if (!read.success) throw refused("stress.json", read.error);
  return read.data.dalbosAtOnce;
};
const typedAs = (typed: string): DalbosAtOnce => {
  const read = typedSchema.safeParse(typed);
  if (!read.success) throw refused("DALBO_STRESS_AT_ONCE", read.error);
  return read.data;
};

/** `file` is the file's text, and `typed` the variable's: null and undefined where there's none. A wrong file is refused either way. */
export const settingIn = (file: string | null, typed: string | undefined): DalbosAtOnce => {
  const kept = file === null ? null : keptIn(file);
  const setting = typed === undefined ? kept : typedAs(typed);
  if (setting === null)
    throw new Error("no stress.json and no DALBO_STRESS_AT_ONCE: how many dalbos at once?");
  return setting;
};

/** A case needing more than the setting is refused: never made smaller, nor left out. */
export const enoughFor = (needs: number, setting: DalbosAtOnce): void => {
  if (needs > setting)
    throw new Error(`the case runs ${needs} dalbos at once, and the setting is ${setting}`);
};

/**
 * That a case's dalbos were running together: `most` is the most there were at any moment of any try. Of the case and
 * not of each try, whose starts are up to 40 ms apart by its seed: one may fall short by chance, with nothing wrong.
 */
export const wereTogether = (most: number, needs: number): void => {
  if (most !== needs)
    throw new Error(
      `at most ${most} dalbos were at a store together, and the case is for ${needs}`,
    );
};
