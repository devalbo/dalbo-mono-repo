import { FACTS, type DalboFacts, type FactId } from "../../../src/facts/schema.ts";
import { factStoreContract } from "../../helpers/factStoreContract.ts";
import { memoryStore, type Row } from "../../helpers/memoryStore.ts";

factStoreContract("memory", () => {
  const rows = new Map<FactId, Row<DalboFacts>>();
  return Promise.resolve((author) => Promise.resolve(memoryStore(FACTS, rows, author)));
});
