import { factStoreContract } from "../../helpers/factStoreContract.ts";
import { memoryStore, type Row } from "../../helpers/fakeFacts.ts";

// The fake that command tests use keeps the same contract as the real stores.
factStoreContract("memory (the tests' fake)", () => {
  const rows = new Map<string, Row>();
  return Promise.resolve((author) => Promise.resolve(memoryStore(rows, author)));
});
