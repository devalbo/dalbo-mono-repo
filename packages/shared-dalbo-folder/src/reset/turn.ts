import { setTimeout as after } from "node:timers/promises";
import { locked } from "#src/node/life.ts";
import type { Places } from "#src/node/places.ts";
import { openedToChange } from "#src/node/sqlite.ts";
import type { Wait } from "#src/sharedDalboFolder.contract.ts";

/** One reset at a time (slice-031h6, Design 2): a lock of its own, on an empty file that stays there on purpose. */

const A_MOMENT_MS: Wait = 50;

export interface Turn {
  readonly is: "had" | "had-after-another";
  readonly done: () => void;
}

/** Waited for as long as `most`, and null where another has it still. */
export const turnAt = async (
  { resetting }: Pick<Places, "resetting">,
  most: Wait,
): Promise<Turn | null> => {
  const connection = openedToChange(resetting);
  const done = () => {
    connection.close();
  };
  if (locked(connection)) return { is: "had", done };
  for (const wait of Array.from({ length: Math.ceil(most / A_MOMENT_MS) }, () => A_MOMENT_MS)) {
    await after(wait);
    if (locked(connection)) return { is: "had-after-another", done };
  }
  done();
  return null;
};
