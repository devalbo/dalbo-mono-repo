import type { Agent } from "dalbo-facts";
import {
  type EvoluFile,
  type EvoluFolder,
  evoluFileNamed,
  evoluFileOf,
  thereWith,
} from "#src/node/files.ts";
import { WorkerStoppedError } from "./workerFaults.ts";
import { computersErrorIn } from "./computersError.ts";
import { type EvoluFailed, EvoluUnreadableError } from "./evoluUnreadableError.ts";
import { sqliteNumberOf, type Thrown } from "./faultRead.ts";

/** Whose database it is, and where. */
export interface Whose {
  readonly folder: EvoluFolder;
  readonly author: Agent;
}

/** The database's file: by the name the worker gives, where it's told, or the one that's listed; null where there's none. */
const fileOf = ({ folder, author }: Whose, thrown: Thrown): Promise<EvoluFile | null> => {
  const stoppedAt = thrown instanceof WorkerStoppedError ? thrown.database : null;
  return stoppedAt === null
    ? evoluFileOf(folder, author)
    : Promise.resolve(evoluFileNamed(folder, stoppedAt));
};

/** Which of the author's failed: their database, where it's there; else the making of it; or the folder, where that can't be told. */
const failedOf = async (whose: Whose, thrown: Thrown): Promise<EvoluFailed> => {
  const { folder, author } = whose;
  try {
    const file = await fileOf(whose, thrown);
    const files = await thereWith(folder, file);
    return files.length === 0 ? { is: "making", author } : { is: "database", author, files };
  } catch {
    return { is: "folder" };
  }
};

/** Evolu's and the computer's own as `EvoluUnreadableError`, saying which of the author's failed; an error of dalbo's as it is. */
const saidAs = async (whose: Whose, thrown: Thrown): Promise<Error> => {
  const computers = thrown instanceof Error ? computersErrorIn(thrown) : null;
  const isEvolus = computers !== null || sqliteNumberOf(thrown) !== null;
  if (thrown instanceof EvoluUnreadableError || (thrown instanceof Error && !isEvolus))
    return thrown;
  const failed = await failedOf(whose, thrown);
  return new EvoluUnreadableError(whose.folder, failed, computers ?? thrown);
};

/** Throws on what was thrown, said as `whose` (`saidAs`). */
export const thrownFrom =
  (whose: Whose) =>
  async (thrown: Thrown): Promise<never> => {
    throw await saidAs(whose, thrown);
  };
