// node write-between-lists.mjs <packages/dalbo> <scratch folder>, both absolute (cl-vk7, 2026-12-22)
// Both authors have databases before the reader opens. The other's write lands between the reader's SQLite list and its Evolu list.
import { spawnSync } from "node:child_process";
import { mkdtempSync, mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
const [pkg, scratch] = process.argv.slice(2);
const ws = mkdtempSync(join(scratch, "ws-"));
writeFileSync(join(ws, "pnpm-workspace.yaml"), "packages: []\n");
writeFileSync(join(ws, "package.json"), '{"name":"dalbo-mono-repo"}');
mkdirSync(join(ws, "root"));
const envOf = (me) => ({
  PATH: process.env.PATH,
  HOME: ws,
  NO_COLOR: "1",
  TEST_DALBO_STORE_DIR: join(ws, "store"),
  DALBO_AUTHOR: me,
  DALBO_CLANKER: me,
});
const run = (args, me) => {
  const r = spawnSync(process.execPath, [join(pkg, "bin/dalbo.ts"), ...args], {
    cwd: ws,
    encoding: "utf8",
    env: envOf(me),
  });
  return `exit ${r.status} ${(r.stdout + r.stderr).split("\n")[0]}`;
};
console.log(
  "init",
  run(["init", "--store", "trio", "--root", join(ws, "root"), "--author", "devalbo"], "devalbo"),
);
for (const a of ["cl-albo1", "cl-ops1"])
  console.log(a, run(["sliks", "tx", "first", "--to", "cl-rv1"], a));
process.chdir(ws);
const { nodeContext } = await import(join(pkg, "src/adapters/node.ts"));
const { withStore } = await import(join(pkg, "src/commands/storeAccess.ts"));
const base = nodeContext(envOf("cl-ops1"));
let armed = false;
const { parityOver } = await import(join(pkg, "src/adapters/parity.ts"));
const facts = parityOver({
  ...base.facts,
  openSqlite: async (...a) => {
    const s = await base.facts.openSqlite(...a);
    return {
      ...s,
      list: async (t) => {
        const rows = await s.list(t);
        if (armed) {
          armed = false;
          console.log(
            "  between the lists, cl-albo1:",
            run(["sliks", "tx", "between", "--to", "cl-rv1"], "cl-albo1"),
          );
        }
        return rows;
      },
    };
  },
});
const res = await withStore({ ...base, facts }, ws, { author: null }, async (store) => {
  armed = true;
  let first;
  try {
    first = `${(await store.list("slikWritten")).length} rows, agreed`;
  } catch (e) {
    first = `${e.name}: ${e.message.slice(0, 200)}`;
  }
  console.log("cl-ops1 lists, the write landing between:", armed ? "NOT INTERLEAVED" : first);
  let again;
  try {
    again = `${(await store.list("slikWritten")).length} rows, agreed`;
  } catch (e) {
    again = `${e.name}: ${e.message.slice(0, 200)}`;
  }
  console.log("the same store, listed again:", again);
  return { success: true, data: 0 };
});
console.log(JSON.stringify(res).slice(0, 300));
process.exit(0);
