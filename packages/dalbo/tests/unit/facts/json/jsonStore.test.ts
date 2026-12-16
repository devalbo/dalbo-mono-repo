import { factStoreContract } from "../../../helpers/factStoreContract.ts";
import { kindsContract } from "../../../helpers/kindsContract.ts";
import { jsonStorage } from "../../../helpers/jsonStores.ts";

/** The JSON store held to every store's contracts, on files in memory (Done when 1 and 2). */

kindsContract("jsonl-fs", () => {
  const storage = jsonStorage();
  return Promise.resolve((author, lists) => storage.open(author, { lists }));
});

factStoreContract("jsonl-fs", () => {
  const storage = jsonStorage();
  return Promise.resolve({
    open: (author) => storage.open(author),
    refusing: (type) => {
      storage.refusing.add(type);
      return Promise.resolve(() => {
        storage.refusing.delete(type);
        return Promise.resolve();
      });
    },
  });
});
