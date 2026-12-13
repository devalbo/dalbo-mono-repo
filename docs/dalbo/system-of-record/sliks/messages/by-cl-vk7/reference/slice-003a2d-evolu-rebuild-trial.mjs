// slice-003a2d, step 1's trial, second part: the old store's authors synced through a relay, as a
// real store's are; rebuilt the same way, through a new relay; and Evolu's own row times compared.
// A trial, not dalbo's code. Copied into packages/dalbo (for its node_modules) and run there, on a scratch
// folder, never a store: node trial.mjs <scratch folder>; then the copy deleted.
import { mkdir } from "node:fs/promises";
import { join } from "node:path";
import { createQueryBuilder } from "@evolu/common";
const P = `${process.cwd()}/src/facts/`;
const { evoluAuthorsIn, openEvoluReader } = await import(P + "evoluReader.ts");
const { DALBO_EVOLU, evoluFolderSchema, openEvoluStore, appIn } = await import(P + "evoluStore.ts");
const { startRelay, relayFolderSchema } = await import(P + "relay.ts");
const { agentSchema } = await import(P + "sliceSchema.ts");
const { FACTS } = await import(P + "schema.ts");

const base = process.argv[2] ?? "";
const types = Object.keys(FACTS);
const authors = ["devalbo", "cl-albo1", "cl-vk7"].map((a) => agentSchema.parse(a));
const at = (n) => new Date(Date.UTC(2026, 11, 6, 0, 0, n)).toISOString();
const factsBy = (author, i) => [
  {
    type: "slice",
    ...FACTS.slice.parse({
      repo: "dalbo-mono-repo",
      slice: `slice-10${i}`,
      name: `by ${author}`,
      parent: null,
      plan: null,
      at: at(i * 10),
    }),
  },
  {
    type: "sliceUpdate",
    ...FACTS.sliceUpdate.parse({
      repo: "dalbo-mono-repo",
      slice: `slice-10${i}`,
      state: "building",
      owner: null,
      note: `set by ${author}`,
      at: at(i * 10 + 1),
    }),
  },
];
const place = async (name) => {
  const root = join(base, name);
  await mkdir(join(root, "dalbo-db-evolu"), { recursive: true });
  const relay = await startRelay(relayFolderSchema.parse(join(root, "dalbo-db-relay")), 0);
  return { folder: evoluFolderSchema.parse(join(root, "dalbo-db-evolu")), relay };
};
const openAs = (p, author) =>
  openEvoluStore(DALBO_EVOLU, {
    folder: p.folder,
    author,
    relay: p.relay.address,
    syncWaitMs: 3000,
  });
const syncAll = async (p) => {
  for (const a of authors) await (await openAs(p, a)).close();
};
const readEach = async (folder) => {
  const out = new Map();
  for (const author of await evoluAuthorsIn(folder)) {
    const r = await openEvoluReader(DALBO_EVOLU, { folder, author });
    const rows = [];
    for (const t of types)
      for (const { id, author: who, ...f } of await r.list(t))
        rows.push(`${t} ${id} ${who} ${JSON.stringify(f)}`);
    await r.close();
    out.set(author, rows.toSorted());
  }
  return out;
};
const createdAtOf = async (folder, author) => {
  const { evolu, group, end } = await appIn(DALBO_EVOLU.tables, folder, author);
  const rows = await evolu.loadQuery(
    createQueryBuilder(DALBO_EVOLU.tables)((db) =>
      db.selectFrom("slice").select(["id", "createdAt"]).where("ownerId", "=", group.id),
    ),
  );
  await end();
  return new Map(rows.map((r) => [r.id, r.createdAt]));
};

const old = await place("old");
for (const [i, a] of authors.entries()) {
  const s = await openAs(old, a);
  await s.write(factsBy(a, i));
  await s.close();
}
await syncAll(old);
const before = await readEach(old.folder);
for (const [a, rows] of before) console.log(`old, ${a}'s database: ${rows.length} rows`);
const union = [...new Set([...before.values()].flat())];
console.log("old, rows in all:", union.length);
const createdOld = await createdAtOf(old.folder, authors[0]);

const fresh = await place("new");
for (const a of authors) {
  const mine = union
    .map((line) => line.split(" "))
    .filter(([, , who]) => who === a)
    .map(([t, , , ...json]) => ({ type: t, ...JSON.parse(json.join(" ")) }));
  const s = await openAs(fresh, a);
  const w = await s.write(mine);
  await s.close();
  console.log(`new, ${a} wrote ${w.written}, skipped ${w.skipped}`);
}
await syncAll(fresh);
const after = await readEach(fresh.folder);
let same = true;
for (const a of authors) {
  const ok = JSON.stringify(before.get(a)) === JSON.stringify(after.get(a));
  same &&= ok;
  console.log(
    `new, ${a}'s database: ${after.get(a)?.length} rows, ${ok ? "the same as old" : "DIFFERENT"}`,
  );
}
const createdNew = await createdAtOf(fresh.folder, authors[0]);
const [id] = createdOld.keys();
console.log("a slice row's createdAt, old:", createdOld.get(id), "new:", createdNew.get(id));
await old.relay.stop();
await fresh.relay.stop();
console.log("every database the same:", same);
process.exit(same ? 0 : 1);
