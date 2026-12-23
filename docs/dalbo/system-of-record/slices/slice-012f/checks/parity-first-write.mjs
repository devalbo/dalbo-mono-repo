import { spawnSync } from "node:child_process";
import { mkdtempSync, mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
const [pkg, base] = process.argv.slice(2);
const ws = mkdtempSync(join(base, "parity-"));
writeFileSync(join(ws, "pnpm-workspace.yaml"), "packages: []\n");
writeFileSync(join(ws, "package.json"), '{"name":"dalbo-mono-repo"}');
mkdirSync(join(ws, "root"));
const run = (args, me) => {
  const r = spawnSync(process.execPath, [join(pkg, "bin/dalbo.ts"), ...args], {
    cwd: ws,
    encoding: "utf8",
    env: {
      PATH: process.env.PATH,
      HOME: ws,
      NO_COLOR: "1",
      TEST_DALBO_STORE_DIR: join(ws, "store"),
      DALBO_AUTHOR: me,
      DALBO_CLANKER: me,
    },
  });
  return `exit ${r.status} ${(r.stdout + r.stderr).split("\n")[0]}`;
};
console.log(
  "init",
  run(["init", "--store", "trio", "--root", join(ws, "root"), "--author", "devalbo"], "devalbo"),
);
process.chdir(ws);
const { nodeContext } = await import(join(pkg, "src/adapters/node.ts"));
const { withStore } = await import(join(pkg, "src/commands/storeAccess.ts"));
const ctx = nodeContext({
  PATH: process.env.PATH,
  HOME: ws,
  NO_COLOR: "1",
  TEST_DALBO_STORE_DIR: join(ws, "store"),
  DALBO_AUTHOR: "cl-ops1",
  DALBO_CLANKER: "cl-ops1",
});
for (const round of [
  "cl-albo1's first write ever",
  "cl-albo1's second write, its database there when cl-ops1 opened",
]) {
  const res = await withStore(ctx, ws, { author: null }, async (store) => {
    console.log(round + ":", run(["sliks", "tx", "a", "--to", "cl-rv1"], "cl-albo1"));
    const rows = await store.list("slikWritten");
    return { success: true, data: rows.length };
  });
  console.log(
    "  cl-ops1, its store opened before that write, lists:",
    res.success ? `${res.data} rows, agreed` : JSON.stringify(res).slice(0, 420),
  );
}
console.log("a fresh read after:", run(["sliks"], "cl-ops1"));
process.exit(0);
