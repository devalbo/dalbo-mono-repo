import type { FactId } from "../../../src/facts/schema.ts";
import { kindsContract } from "../../helpers/kindsContract.ts";
import { KINDS, type Kinds } from "../../../src/facts/kinds/all.ts";
import { memoryStore, type Row } from "../../helpers/memoryStore.ts";

kindsContract("memory", () => {
  const rows = new Map<FactId, Row<Kinds>>();
  return Promise.resolve((author, lists) =>
    Promise.resolve(memoryStore(KINDS, rows, author, { lists })),
  );
});
