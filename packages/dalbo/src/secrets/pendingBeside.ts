import { type FilePath, filePathSchema } from "dalbo-facts";
import type { Given } from "./check.ts";
import type { FilePorts } from "./scan/committed.ts";

/**
 * The files `--pending` names, and every one beside each named from it, `<its name>.…` (slice-033a,
 * case 19): a line waits in a file of its own, so a secret in one nobody named would pass.
 */

/** A folder's files, each by its path in that folder, and a file's text. */
export interface BesidePorts extends Pick<FilePorts, "text"> {
  readonly names: (folder: FilePath) => Promise<readonly FilePath[]>;
}

/** How many times the files are listed before it's said they keep changing. */
const LOOKS = 5;

/** `file` and those beside it, as they're listed now, each its whole path. */
const besideNow = async (ports: BesidePorts, file: FilePath): Promise<readonly FilePath[]> => {
  const folder = file.slice(0, file.lastIndexOf("/") + 1);
  const name = file.slice(folder.length);
  return (await ports.names(filePathSchema.parse(folder === "" ? "." : folder)))
    .filter((each) => each === name || each.startsWith(`${name}.`))
    .map((each) => filePathSchema.parse(`${folder}${each}`));
};

/** Each file's text, null where it can't be read; or null when one listed has gone. */
const readAll = async (
  ports: BesidePorts,
  files: readonly FilePath[],
): Promise<readonly Given[] | null> => {
  const read = await Promise.all(
    files.map(async (file) => ({ file, found: await ports.text(file) })),
  );
  return read.some(({ found }) => found.is === "gone")
    ? null
    : read.map(({ file, found }) => ({ file, text: found.is === "read" ? found.text : null }));
};

/**
 * What every file named, and those beside it, hold, each once. One gone since it was listed was
 * taken by a command that writes, so all are listed again; still changing at the fifth look, it's
 * said, never read past, since a secret could be in what was missed (cl-rp1/236#3). A name with
 * nothing there at all is one that can't be read.
 */
export const pendingGiven = async (
  ports: BesidePorts,
  named: readonly FilePath[],
): Promise<readonly Given[] | "changing"> => {
  for (let look = 0; look < LOOKS; look += 1) {
    const found = await Promise.all(named.map((file) => besideNow(ports, file)));
    const none = named.filter((_, at) => found[at]?.length === 0);
    const read = await readAll(ports, [...new Set(found.flat())]);
    if (read !== null) return [...read, ...none.map((file) => ({ file, text: null }))];
  }
  return "changing";
};
