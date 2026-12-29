import { shownWords } from "dalbo-brands";
import { filePathSchema, type JsonRoot } from "dalbo-facts";
import { LineUnreadableError } from "dalbo-store-interface";
import { type JsonStorage, keepingOver, memoryFileOps } from "dalbo-store-json/shared-test";
import type { FolderPorts } from "#src/adapters/folderPorts.ts";
import type { FakeLayout, FakeLayoutOptions } from "#tests/helpers/fakeLayout.ts";
import { DALBOS } from "#tests/helpers/jsonStores.ts";

/** The JSON store as `facts migrate` looks after it, over the fake's own files in memory (slice-062c). */

/** Why its logs aren't read, as a test asks: the disk's refusal, or a row no dalbo had. */
const unread = (root: JsonRoot, fails: NonNullable<FakeLayoutOptions["rewriteJsonFails"]>) =>
  fails === "read"
    ? new Error("permission denied")
    : new LineUnreadableError(
        filePathSchema.parse(root),
        { log: shownWords("store/days/d.log.jsonl"), line: 3 },
        shownWords("slikAsked isn't a kind"),
      );

/** Its rows read and rewritten in `storage`, each said in what the fake's folder did. */
export const fakeJsonIn =
  (
    storage: JsonStorage,
    { rewriteJsonFails: fails }: FakeLayoutOptions,
    { migrated }: Pick<FakeLayout, "migrated">,
  ): FolderPorts["jsonIn"] =>
  (folder, root, held) => {
    const at = { root, lockFolder: folder };
    const store = keepingOver(memoryFileOps(storage.files), DALBOS, { held, at });
    return {
      ...store,
      rowsAsWritten: (kinds) => {
        if (fails !== undefined) return Promise.reject(unread(root, fails));
        migrated.push(shownWords("read the JSON store's rows"));
        return store.rowsAsWritten(kinds);
      },
      rewritten: (rewriting) => {
        const many = String(rewriting.gone.length);
        migrated.push(
          shownWords(`rewrote ${many} of the JSON store's rows, by ${rewriting.runner}`),
        );
        return store.rewritten(rewriting);
      },
    };
  };
