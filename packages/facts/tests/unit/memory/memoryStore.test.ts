import { type FactId, KINDS, type Kinds } from "dalbo-facts";
import { kindsContract } from "#shared-test/kinds/kindsContract.ts";
import { memoryStore, type Row } from "#shared-test/memoryStore.ts";

kindsContract("memory", () => {
  const rows = new Map<FactId, Row<Kinds>>();
  return Promise.resolve((author, lists) =>
    Promise.resolve(memoryStore({ facts: KINDS, rows }, author, { lists })),
  );
});
