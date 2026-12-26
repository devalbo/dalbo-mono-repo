import { readFileSync } from "node:fs";
import { type ShownWords, shownWords } from "dalbo-brands";
import { z } from "zod";
import { SETTINGS_UNSET } from "#src/decide/workersInAll.ts";
import { type MachineSettings, machineSettingsSchema } from "#src/machine.contract.ts";
import type { Places } from "./places.ts";

/**
 * What the computer's owner has set (slice-031h2, Design 8). One a newer dalbo knows and this one doesn't is said and passed
 * over, or the first added would stop every older dalbo's tests; a value that's wrong is refused, by the file's whole path.
 */

const GONE = z.object({ code: z.literal("ENOENT") });
/** The same, with what it doesn't know left out. */
const knownSchema = z.object({ pool: z.object(machineSettingsSchema.shape.pool.shape) });

const jsonAt = ({ settings }: Pick<Places, "settings">) => {
  try {
    return z.json().parse(JSON.parse(readFileSync(settings, "utf8")));
  } catch (error) {
    if (GONE.safeParse(error).success) return SETTINGS_UNSET;
    throw new Error(`${settings} can't be used: ${String(error)}`, { cause: error });
  }
};

export const settingsIn = (
  places: Pick<Places, "settings">,
  say: (line: ShownWords) => void,
): MachineSettings => {
  const given = jsonAt(places);
  const known = knownSchema.safeParse(given);
  if (!known.success) {
    throw new Error(`${places.settings} can't be used: ${z.prettifyError(known.error)}`);
  }
  for (const { path, message } of machineSettingsSchema.safeParse(given).error?.issues ?? []) {
    const where = ["settings", ...path].join(".");
    say(shownWords(`${places.settings}: passed over in ${where}: ${message}`));
  }
  return machineSettingsSchema.parse(known.data);
};
