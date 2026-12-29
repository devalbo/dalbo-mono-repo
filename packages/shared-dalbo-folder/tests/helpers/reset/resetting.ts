import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { type FolderPath, folderPathSchema, type Places } from "#src/node/places.ts";
import type { KeptAside, ResetEnded } from "#src/reset/reset.contract.ts";
import { recordReset } from "#src/reset/reset.ts";
import type { Resetting } from "#src/reset/written.ts";
import { NOW } from "#tests/helpers/recordOnDisk.ts";

/** A reset of a record made for a test, and what's there before it and after (slice-031h6). */

/** Long enough for a reset that isn't held up, and short enough to be waited for. */
const SOON = 400;
export const reset = (places: Places, own?: Partial<Resetting>): Promise<ResetEnded> =>
  recordReset({ places, now: () => NOW, busyAfter: SOON, turnAfter: SOON, ...own });

const TEXT = "latin1";
/** What the record's files hold, by their ends; one that isn't there is left out. */
export const bytesIn = (
  folder: FolderPath,
): Readonly<Record<FolderPath, ReturnType<typeof readFileSync>>> =>
  Object.fromEntries(
    ["shared.sqlite", "shared.sqlite-wal"]
      .filter((name) => existsSync(join(folder, name)))
      .map((name) => [name, readFileSync(join(folder, name), TEXT)]),
  );
export const inAside = (places: Places, aside: KeptAside): ReturnType<typeof bytesIn> =>
  bytesIn(folderPathSchema.parse(join(places.folder, aside)));
/** What's in the machine's folder that a reset might have left there: a copy, or a record being made. */
export const leftIn = ({ folder, putAside }: Places): readonly FolderPath[] =>
  [
    ...readdirSync(folder).filter((name) => /making|looked-at/u.test(name)),
    ...(existsSync(putAside) ? readdirSync(putAside) : []),
  ].map((name) => folderPathSchema.parse(name));

/** The time at each of a reset's steps, with `does` done as it asks for the `nth`: so what happens then is between two of them. */
export const atAsking = (nth: Resetting["busyAfter"], does: () => void): Resetting["now"] => {
  const asked: (typeof NOW)[] = [];
  return () => {
    asked.push(NOW);
    if (asked.length === nth) does();
    return NOW;
  };
};
