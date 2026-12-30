import { rename } from "node:fs/promises";
import { join } from "node:path";
import { STORE_FILES, type StoreFolder, storeFolderSchema } from "dalbo-facts";
import { scratchFolder } from "dalbo-facts/shared-test";
import { evoluFolderSchema } from "dalbo-store-evolu";
import type { Making } from "#src/adapters/opening/make.ts";
import { ALBO1, VK7 } from "#tests/helpers/older/oldMessages.ts";
import { MAKING } from "#tests/helpers/sqlite/kept.ts";
import { evoluOldAuthorMade } from "#tests/helpers/storeFiles.ts";

/** Evolu's `facts migrate` killed with one author's rows written again and another's not. */

/** Two authors' databases, each with their own messages as an older dalbo wrote them. */
export const twoAuthors = async (): Promise<StoreFolder> => {
  const folder = storeFolderSchema.parse(scratchFolder().folder);
  const evolu = evoluFolderSchema.parse(join(folder, STORE_FILES.evolu));
  await evoluOldAuthorMade(evolu, VK7, "old");
  await evoluOldAuthorMade(evolu, ALBO1, "old");
  return folder;
};

/** Evolu's side, killed once every database but `ALBO1`'s is done: theirs isn't there to be found meanwhile. */
export const killedBetween = (): Making => ({
  ...MAKING,
  olderEvoluIn: (folder) => {
    const whole = MAKING.olderEvoluIn(folder);
    const secret = join(folder, STORE_FILES.evolu, "authors", `${ALBO1}.secret`);
    return {
      ...whole,
      rewritten: async (rewriting) => {
        const rows = rewriting.rows.filter(({ author }) => author !== ALBO1);
        await rename(secret, `${secret}-away`);
        await whole.rewritten({ ...rewriting, rows });
        await rename(`${secret}-away`, secret);
        throw new Error("killed");
      },
    };
  },
});
