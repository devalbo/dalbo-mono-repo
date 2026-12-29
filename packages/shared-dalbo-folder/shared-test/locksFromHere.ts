import { mkdirSync } from "node:fs";
import { join } from "node:path";
import { shownWords } from "dalbo-brands";
import { folderPathSchema, type Places } from "#src/node/places.ts";
import { type Connection, openedToChange } from "#src/node/sqlite.ts";
import type { Living } from "#src/sharedDalboFolder.contract.ts";
import type { LivingId } from "#src/sharedRecord.contract.ts";

export interface LocksFromHere {
  readonly hold: (living: Omit<Living, "keptAt">) => void;
  readonly letGo: (id: LivingId) => void;
  readonly letAllGo: () => void;
}

/** The locks held from here, by whose they are. */
export const locksIn = ({ running }: Pick<Places, "running">): LocksFromHere => {
  const locks = new Map<LivingId, Connection>();
  return {
    hold: ({ id, pid }: Omit<Living, "keptAt">) => {
      mkdirSync(running, { recursive: true });
      const lock = openedToChange(folderPathSchema.parse(join(running, `${id}.${pid}`)));
      lock.exec(shownWords("begin exclusive"));
      locks.set(id, lock);
    },
    letGo: (id: LivingId) => {
      locks.get(id)?.close();
      locks.delete(id);
    },
    letAllGo: () => {
      for (const lock of locks.values()) lock.close();
      locks.clear();
    },
  };
};
