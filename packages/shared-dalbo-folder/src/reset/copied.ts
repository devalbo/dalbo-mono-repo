import { execFileSync } from "node:child_process";
import { randomUUID } from "node:crypto";
import { existsSync, mkdirSync, readdirSync, renameSync, rmSync } from "node:fs";
import { basename, join } from "node:path";
import { type FolderPath, folderPathSchema, type Places } from "#src/node/places.ts";
import { type Moment, SHARED_RECORD } from "#src/sharedRecord.contract.ts";
import { type KeptAside, keptAsideSchema } from "./reset.contract.ts";

/** The record's files copied, before SQLite has opened any of them: opening one that isn't SQLite takes its `-wal` away (slice-031h6, Design 2). */

const AFTER_NAME = ["", "-wal", "-shm"].map((after) => `${SHARED_RECORD}${after}`);

/**
 * Those of the three that are there, copied by `cp`: a file that `node:fs` opens and closes loses the locks this process has on it.
 * They're a folder's own, so a record that isn't there is copied as an empty one.
 */
const copiedInto = (from: FolderPath, to: FolderPath): void => {
  mkdirSync(to, { recursive: true });
  const files = AFTER_NAME.map((name) => join(from, name)).filter((file) => existsSync(file));
  if (files.length > 0) execFileSync("cp", ["-p", ...files, to]);
};

/** Its name, by the second; one more in the same second has a dash more. */
const nameFor = (places: Places, second: KeptAside): KeptAside =>
  existsSync(join(places.folder, second))
    ? nameFor(places, keptAsideSchema.parse(second.replace(/Z$/u, "-Z")))
    : second;

/** The record copied aside, under a name that ends in `-partial` till it's whole, so one cut short is never taken for a copy. */
export const keptAside = (places: Places, now: Moment): KeptAside => {
  const second = now.slice(0, 19).replaceAll(":", "-");
  const aside = nameFor(places, keptAsideSchema.parse(`${basename(places.putAside)}/${second}Z`));
  const whole = join(places.folder, aside);
  const partial = folderPathSchema.parse(`${whole}-partial`);
  copiedInto(places.folder, partial);
  renameSync(partial, whole);
  return aside;
};
export const asideIn = ({ folder }: Pick<Places, "folder">, aside: KeptAside): FolderPath =>
  folderPathSchema.parse(join(folder, aside));

/** Each whole copy there is. */
export const asidesIn = ({ folder, putAside }: Places): ReadonlySet<KeptAside> =>
  new Set(
    existsSync(putAside)
      ? readdirSync(putAside).flatMap(
          (name) => keptAsideSchema.safeParse(join(basename(putAside), name)).data ?? [],
        )
      : [],
  );

/** `read` of a copy made for it and taken away after, of the record in `from`: what's there is never opened, and never changed. */
export const readOfCopy = <Read>(
  { folder }: Pick<Places, "folder">,
  from: FolderPath,
  read: (record: FolderPath) => Read,
): Read => {
  const copy = folderPathSchema.parse(join(folder, `looked-at.${randomUUID()}`));
  try {
    copiedInto(from, copy);
    return read(folderPathSchema.parse(join(copy, SHARED_RECORD)));
  } finally {
    rmSync(copy, { recursive: true, force: true });
  }
};
