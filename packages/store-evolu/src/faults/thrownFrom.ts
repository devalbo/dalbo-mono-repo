import type { Agent } from "dalbo-facts";
import { type EvoluFolder, evoluFileNamed, evoluFileOf } from "#src/node/files.ts";
import { WorkerStoppedError } from "./workerFaults.ts";
import { EvoluRefusedError } from "./evoluRefusedError.ts";
import { EvoluUnreadableError } from "./evoluUnreadableError.ts";
import { sqliteNumberOf, type Thrown } from "./faultRead.ts";

/** Whose database it is, and where. */
export interface Whose {
  readonly folder: EvoluFolder;
  readonly author: Agent;
}

/** Throws on what was thrown: an error of dalbo's or the computer's as it is, and Evolu's as `EvoluUnreadableError`, naming the file. */
export const thrownFrom =
  ({ folder, author }: Whose) =>
  async (thrown: Thrown): Promise<never> => {
    const stoppedAt = thrown instanceof WorkerStoppedError ? thrown.database : null;
    const file =
      stoppedAt === null
        ? await evoluFileOf(folder, author).catch(() => null)
        : evoluFileNamed(folder, stoppedAt);
    const isOurs = thrown instanceof Error && sqliteNumberOf(thrown) === null;
    throw isOurs || thrown instanceof EvoluRefusedError
      ? thrown
      : new EvoluUnreadableError(file ?? folder, thrown);
  };
