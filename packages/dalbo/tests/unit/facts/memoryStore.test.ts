import { FACTS, type DalboFacts, type FactId } from "../../../src/facts/schema.ts";
import { factStoreContract } from "../../helpers/factStoreContract.ts";
import { memoryStore, type Row } from "../../helpers/memoryStore.ts";

factStoreContract("memory", () => {
  const rows = new Map<FactId, Row<DalboFacts>>();
  const refusing = new Set<string>();
  return Promise.resolve({
    open: (author) => Promise.resolve(memoryStore(FACTS, rows, author, { refusing })),
    refusing: (type) => {
      refusing.add(type);
      return Promise.resolve(() => {
        refusing.delete(type);
        return Promise.resolve();
      });
    },
  });
});
