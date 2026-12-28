import type { FactId } from "../../../src/schema.ts";
import { kindsContract } from "../../../shared-test/kinds/kindsContract.ts";
import { KINDS, type Kinds } from "../../../src/kinds/all.ts";
import { memoryStore, type Row } from "../../../shared-test/memoryStore.ts";

kindsContract("memory", () => {
  const rows = new Map<FactId, Row<Kinds>>();
  return Promise.resolve((author, lists) =>
    Promise.resolve(memoryStore(KINDS, rows, author, { lists })),
  );
});
