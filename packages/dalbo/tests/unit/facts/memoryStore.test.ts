import { FACTS, type DalboFacts, type FactId } from "../../../src/facts/schema.ts";
import { factStoreContract } from "../../helpers/factStoreContract.ts";
import { kindsContract } from "../../helpers/kindsContract.ts";
import { KINDS, type Kinds } from "../../../src/facts/kinds/all.ts";
import { memoryStore, type Row } from "../../helpers/memoryStore.ts";

kindsContract("memory", () => {
  const rows = new Map<FactId, Row<Kinds>>();
  return Promise.resolve((author, lists) =>
    Promise.resolve(memoryStore(KINDS, rows, author, { lists })),
  );
});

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
