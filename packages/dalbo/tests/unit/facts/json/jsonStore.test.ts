import { kindsContract } from "../../../helpers/kindsContract.ts";
import { jsonStorage } from "../../../helpers/json/madeUp.ts";
import { JSONL_FS } from "../../../../src/facts/storeWhere.ts";

/** The JSON store held to every store's contracts, on files in memory (Done when 1 and 2). */

kindsContract(JSONL_FS, () => {
  const storage = jsonStorage();
  return Promise.resolve((author, lists) => storage.open(author, { lists }));
});
