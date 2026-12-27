// cl-rv1, 2026-12-22: Design 5 with two kinds listed at once, each with a passing gap. Copied to packages/dalbo/tests/unit/facts/
// in a scratch copy whose devParityStore looks twice; run: npx vitest run --coverage.enabled=false tests/unit/facts/lists-at-once.test.ts
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { tempFolder } from "dalbo-vitest-preset";
import { devParityStore } from "../../../src/facts/devParityStore.ts";
import { FACTS } from "../../../src/facts/schema.ts";
import { agentSchema } from "../../../src/facts/sliceSchema.ts";
import {
  DALBO_SQLITE,
  makeSqliteStore,
  openSqliteStore,
  sqliteFileSchema,
} from "../../../src/facts/sqliteStore.ts";
import { memoryStore } from "../../helpers/memoryStore.ts";
import { jsonStorage } from "../../helpers/jsonStores.ts";
import { ownerSetFact, sliceAddedFact, stateSetFact } from "../../helpers/sliceFacts.ts";
const A = agentSchema.parse("agent-a");
const facts = [sliceAddedFact(), stateSetFact(), ownerSetFact()];
const tick = (n: number) => new Promise((r) => setTimeout(r, n));
const made = async (withJson: boolean, late: Record<string, number>) => {
  const file = sqliteFileSchema.parse(join(tempFolder("lists-at-once-"), "dalbo-db.sqlite"));
  makeSqliteStore(DALBO_SQLITE, file);
  const sqlite = openSqliteStore(DALBO_SQLITE, file, A);
  const mem = memoryStore(FACTS, new Map(), A);
  const json = withJson ? await jsonStorage().open(A) : null;
  const seed = devParityStore({ sqlite, evolu: mem, json });
  await seed.write(facts);
  const seen = new Set<string>();
  // Each kind's first look misses its row, as when a write lands between two stores' lists.
  const evolu = {
    ...mem,
    list: async (type: any) => {
      const first = !seen.has(type);
      seen.add(type);
      await tick(first ? (late[type] ?? 0) : 5);
      return first ? [] : mem.list(type);
    },
  } as typeof mem;
  return devParityStore({ sqlite, evolu, json });
};
describe.each([
  ["pair", false],
  ["trio", true],
] as const)("%s", (_n, j) => {
  it("one at a time", async () => {
    const p = await made(j, {});
    expect((await p.list("sliceAdded")).length).toBe(1);
    expect((await p.list("sliceStateSet")).length).toBe(1);
  });
  it("two at once, both looks ending together", async () => {
    const p = await made(j, {});
    const l = await Promise.all([p.list("sliceAdded"), p.list("sliceStateSet")]);
    expect(l.map((x) => x.length)).toEqual([1, 1]);
  });
  it("two at once, one's first look ending while the other's second runs", async () => {
    const p = await made(j, { sliceStateSet: 3 });
    const l = await Promise.all([p.list("sliceAdded"), p.list("sliceStateSet")]);
    expect(l.map((x) => x.length)).toEqual([1, 1]);
  });
});
