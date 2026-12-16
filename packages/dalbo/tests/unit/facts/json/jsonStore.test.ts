import { factStoreContract } from "../../../helpers/factStoreContract.ts";
import { kindsContract } from "../../../helpers/kindsContract.ts";
import { jsonStorage } from "../../../helpers/jsonStores.ts";
import { JSONL_FS } from "../../../../src/facts/storeWhere.ts";

/** The JSON store held to every store's contracts, on files in memory (Done when 1 and 2). */

kindsContract(JSONL_FS, () => {
  const storage = jsonStorage();
  return Promise.resolve((author, lists) => storage.open(author, { lists }));
});

factStoreContract(JSONL_FS, () => {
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
