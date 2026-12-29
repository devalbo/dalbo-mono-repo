import { mkdir, writeFile } from "node:fs/promises";
import { basename, join } from "node:path";
import { type FilePath, filePathSchema } from "dalbo-facts";
import {
  DALBO_EVOLU,
  type EvoluFolder,
  evoluFileOf,
  evoluFileSchema,
  madeWhole,
} from "dalbo-store-evolu";
import { ownersIn, type Owners } from "#src/node/app.ts";
import { databaseOf } from "#src/node/files.ts";
import { AGENT_A, freshFolder, running } from "#tests/helpers/evoluFolder.ts";

/** Where the file is that's no database, whose it is, and the secrets its database would be opened with. */
interface Spoilt {
  readonly folder: EvoluFolder;
  readonly at: FilePath;
  readonly owners: Owners;
  readonly whose: FilePath;
}

/** An author's secrets, and a file by their database's name that isn't one, in the folder's `within`. */
export const spoiltIn = async (within: "" | "making-a"): Promise<Spoilt> => {
  const folder = freshFolder();
  await madeWhole(DALBO_EVOLU.tables, { folder, author: AGENT_A }, running);
  const found = await evoluFileOf(folder, AGENT_A);
  const at = filePathSchema.parse(join(folder, within));
  await mkdir(at, { recursive: true });
  const file = join(at, basename(evoluFileSchema.parse(found)));
  await writeFile(file, "not a database\n");
  const owners = await ownersIn(folder, AGENT_A);
  return { folder, at, owners, whose: databaseOf(folder, AGENT_A) };
};
