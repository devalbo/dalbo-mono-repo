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
import { type StoreFailed, StoreUnreadableError } from "dalbo-store-interface";
import { evoluUnreadable } from "./evoluUnreadable.ts";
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
const failedOf = async (whose: Whose, thrown: Thrown): Promise<StoreFailed> => {
  const { folder, author } = whose;
  try {
    const file = await fileOf(whose, thrown);
    const files = await thereWith(folder, file);
    return files.length === 0 ? { is: "making", author } : { is: "database", author, files };
  } catch {
    return { is: "folder" };
  }
};

/** Which it is, where a database was being made: the making, whatever's there by another's hand; or the folder, where that can't be told. */
const makingFailedOf = async ({ folder, author }: Whose): Promise<StoreFailed> => {
  try {
    await evoluFileOf(folder, author);
    return { is: "making", author };
  } catch {
    return { is: "folder" };
  }
};

/** Evolu's and the computer's own as `StoreUnreadableError`, saying which of the author's failed, by `failedIn`; an error of dalbo's as it is. */
const saidAs = async (whose: Whose, thrown: Thrown, failedIn: typeof failedOf): Promise<Error> => {
  const computers = thrown instanceof Error ? computersErrorIn(thrown) : null;
  const isEvolus = computers !== null || sqliteNumberOf(thrown) !== null;
  if (thrown instanceof StoreUnreadableError || (thrown instanceof Error && !isEvolus))
    return thrown;
  const failed = await failedIn(whose, thrown);
  return evoluUnreadable(whose.folder, failed, computers ?? thrown);
};

/** Throws on what was thrown, said as `whose` (`saidAs`), which failed told by `failedIn`. */
const thrownBy =
  (failedIn: typeof failedOf) =>
  (whose: Whose) =>
  async (thrown: Thrown): Promise<never> => {
    const said = await saidAs(whose, thrown, failedIn);
    throw said;
  };
type ThrownOn = ReturnType<typeof thrownBy>;

/** The same of what an author's database threw as it was opened, or from then on. */
export const thrownFrom: ThrownOn = thrownBy(failedOf);

/** The same of what was thrown as their database was being made: the one that's there, if one is, was never opened, and isn't blamed. */
export const thrownMaking: ThrownOn = thrownBy(makingFailedOf);
