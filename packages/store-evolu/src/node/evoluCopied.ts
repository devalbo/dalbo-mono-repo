import { chmod, cp, mkdir, readdir, readFile, stat, writeFile } from "node:fs/promises";
import { basename, join } from "node:path";
import { isDeepStrictEqual } from "node:util";
import { type FilePath, filePathSchema, type LockWaitMs } from "dalbo-facts";
import { StoreNeverStillError } from "dalbo-store-interface";
import { z } from "zod";
import type { EvoluCopiedBy } from "#src/given.ts";
import { authorNamedIn, type EvoluFolder, isFolderThere } from "./files.ts";
import { MAKING } from "./madeWhole.ts";
import { heldStill, type Until, untilAfter } from "#src/node/keeping/heldStill.ts";

/**
 * Evolu's store copied, each author's database as of one moment (slice-062b, Design 8). Not by SQLite's own `backup()`, which says of Evolu's encrypted
 * file that it's no database, nor by Evolu's export, which is plain text.
 */

/** A database's file, then all that SQLite may keep beside it: a `-journal` is left by a dalbo killed as it wrote, and puts the file right as it's opened. */
const ENDS = ["", "-journal", "-wal", "-shm"];

const NOT_THERE = z.object({ code: z.literal("ENOENT") });
/** A file's bytes, null where it isn't there. */
const bytesOf = (file: FilePath): Promise<Uint8Array | null> =>
  readFile(file).catch((error: Error) =>
    NOT_THERE.safeParse(error).success ? null : Promise.reject(error),
  );

/** One of a database's files: what its name ends with, and its bytes. */
interface Part {
  readonly end: (typeof ENDS)[number];
  readonly bytes: Uint8Array | null;
}
/** A database and each file beside it, in `ENDS`' order. */
type Whole = readonly Part[];

const partOf = async (file: FilePath, end: Part["end"]): Promise<Part> => {
  const bytes = await bytesOf(filePathSchema.parse(`${file}${end}`));
  return { end, bytes };
};
const wholeOf = (file: FilePath): Promise<Whole> =>
  Promise.all(ENDS.map((end) => partOf(file, end)));

const isSame = (one: Whole, other: Whole): boolean => isDeepStrictEqual(one, other);

/** How long every database is waited for, together, and until when that is. */
interface Waiting {
  readonly waitMs: LockWaitMs;
  readonly until: Until;
}

/** From where, and to where. */
interface Ways {
  readonly from: FilePath;
  readonly to: FilePath;
}
const waysFor = (
  folder: EvoluFolder,
  into: EvoluFolder,
  name: Parameters<typeof join>[1],
): Ways => ({
  from: filePathSchema.parse(join(folder, name)),
  to: filePathSchema.parse(join(into, name)),
});

/** A database's files written whole, each as readable as the one it's of. */
const written = async (whole: Whole, { from, to }: Ways): Promise<void> => {
  const { mode } = await stat(from);
  await Promise.all(
    whole.map(({ end, bytes }) =>
      bytes === null ? Promise.resolve() : writeFile(`${to}${end}`, bytes, { mode }),
    ),
  );
};

const neverStill = ({ from }: Ways, waitMs: LockWaitMs): StoreNeverStillError =>
  new StoreNeverStillError({ store: "evolu", of: authorNamedIn(basename(from)), waitMs });

/** One database copied; refused where it never held still. */
const databaseCopied = (ways: Ways, { waitMs, until }: Waiting): Promise<void> =>
  heldStill({ look: () => wholeOf(ways.from), isSame }, until).then((whole) =>
    whole === null ? Promise.reject(neverStill(ways, waitMs)) : written(whole, ways),
  );

/** Whether a name is a database's, or that of a file SQLite keeps beside one: each is copied with its database, or not at all. */
const isDatabases = (name: Parameters<typeof authorNamedIn>[0]): boolean =>
  authorNamedIn(name.replace(/-(?:journal|wal|shm)$/u, "")) !== null;

/**
 * The databases first, one after another and all within the one wait, then everything else, the secrets among it: a new author's secret is linked in
 * before their database is, so copied first, one could be missing beside a database that isn't. Listed once: a database there has its secrets there
 * already. What's still being made is left out.
 */
export const evoluCopied = async (
  folder: EvoluFolder,
  into: EvoluFolder,
  { clock, lockWait }: EvoluCopiedBy,
): Promise<void> => {
  if (!isFolderThere(folder)) return;
  const waitMs = lockWait.ms();
  const until = untilAfter(clock, waitMs);
  const { mode } = await stat(folder);
  await mkdir(into, { recursive: true });
  await chmod(into, mode);
  const names = await readdir(folder);
  for (const name of names.filter((each) => authorNamedIn(each) !== null))
    await databaseCopied(waysFor(folder, into, name), { waitMs, until });
  const rest = names.filter((name) => !name.startsWith(MAKING) && !isDatabases(name));
  await Promise.all(
    rest
      .map((name) => waysFor(folder, into, name))
      .map(({ from, to }) => cp(from, to, { recursive: true, preserveTimestamps: true })),
  );
};
