import { copyFileSync, existsSync, mkdirSync, readdirSync, renameSync, rmSync } from "node:fs";
import { basename, join } from "node:path";
import { type FolderPath, folderPathSchema, type Places } from "#src/node/places.ts";
import { type Moment, SHARED_RECORD } from "#src/sharedRecord.contract.ts";
import { type KeptAside, keptAsideSchema } from "./reset.contract.ts";

/**
 * The record's files copied, before SQLite has opened any of them: opening one that isn't SQLite takes its `-wal` away (slice-031h6,
 * Design 2). **Never while this process has the record open:** a file that `node:fs` opens and closes loses the locks this process has on it.
 */

const FILES = ["", "-wal", "-shm"].map((after) => `${SHARED_RECORD}${after}`);

/** Those of the three that are there: a record that isn't is copied as an empty folder. */
export const copiedInto = (from: FolderPath, to: FolderPath): void => {
  mkdirSync(to, { recursive: true });
  for (const name of FILES.filter((each) => existsSync(join(from, each))))
    copyFileSync(join(from, name), join(to, name));
};

export const asideIn = ({ folder }: Pick<Places, "folder">, aside: KeptAside): FolderPath =>
  folderPathSchema.parse(join(folder, aside));

/** Its name, by the second; one more in the same second has a dash more. */
const nameFor = (places: Places, second: KeptAside): KeptAside =>
  existsSync(asideIn(places, second))
    ? nameFor(places, keptAsideSchema.parse(second.replace(/Z$/u, "-Z")))
    : second;

/** The record copied aside, under a name that ends in `-partial` till it's whole, so one cut short is never taken for a copy. */
export const keptAside = (places: Places, now: Moment): KeptAside => {
  const second = now.slice(0, 19).replaceAll(":", "-");
  const aside = nameFor(places, keptAsideSchema.parse(`${basename(places.putAside)}/${second}Z`));
  const whole = asideIn(places, aside);
  const partial = folderPathSchema.parse(`${whole}-partial`);
  copiedInto(places.folder, partial);
  renameSync(partial, whole);
  return aside;
};

/** One whole copy taken away again: the record it's of is still there. */
export const asideGone = (places: Places, aside: KeptAside): void => {
  rmSync(asideIn(places, aside), { recursive: true, force: true });
};

/** Each whole copy there is. */
export const asidesIn = ({ putAside }: Places): ReadonlySet<KeptAside> =>
  new Set(
    existsSync(putAside)
      ? readdirSync(putAside).flatMap(
          (name) => keptAsideSchema.safeParse(`${basename(putAside)}/${name}`).data ?? [],
        )
      : [],
  );
