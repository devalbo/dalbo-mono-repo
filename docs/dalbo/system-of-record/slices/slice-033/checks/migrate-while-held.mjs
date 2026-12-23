// node migrate-while-held.mjs <packages/dalbo> <scratch folder> <never|first|second>, both absolute (cl-vk7, 2026-12-22): run from <packages/dalbo>
// facts migrate's two runs on a version-1 SQLite store, another connection holding the file as nobody else can open it.
import { spawnSync, spawn } from "node:child_process";
import { mkdtempSync, mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
const [pkg, scratch, when] = process.argv.slice(2);
const { makeVersionOne } = await import(join(pkg, "tests/helpers/versionOne.ts"));
const { relayAddressSchema } = await import(join(pkg, "src/facts/relayAddress.ts"));
const base = mkdtempSync(join(scratch, "v1-"));
const store = join(base, "store");
mkdirSync(store);
const repo = join(base, "repo");
mkdirSync(repo);
writeFileSync(join(repo, "pnpm-workspace.yaml"), "packages: []\n");
writeFileSync(join(repo, "package.json"), '{"name":"dalbo-mono-repo"}');
await makeVersionOne(store, "sqlite", relayAddressSchema.parse("ws://localhost:9/"));
const env = {
  ...process.env,
  TEST_DALBO_STORE_DIR: store,
  DALBO_STORE: "sqlite",
  DALBO_AUTHOR: "devalbo",
};
delete env.DALBO_STORE_DIR;
const run = (...a) => {
  const t = performance.now();
  const r = spawnSync(process.execPath, [join(pkg, "bin/dalbo.ts"), ...a, "--author", "devalbo"], {
    cwd: repo,
    env,
    encoding: "utf8",
  });
  return {
    exit: r.status,
    s: ((performance.now() - t) / 1000).toFixed(1),
    out: r.stdout,
    err: r.stderr.split("\n").find((l) => l.includes("Error")) ?? r.stderr.slice(0, 160),
  };
};
const say = (w, r) =>
  console.log(
    `${w}: exit ${r.exit}, ${r.s} s | ${r.out.split("\n")[0].slice(0, 150)} | ${r.err.trim().slice(0, 150)}`,
  );
const hold = () =>
  new Promise((ok) => {
    const p = spawn(process.execPath, [
      "-e",
      `const {DatabaseSync}=require("node:sqlite");const d=new DatabaseSync(process.argv[1]);d.exec("PRAGMA locking_mode=EXCLUSIVE; BEGIN IMMEDIATE; CREATE TABLE held_probe(x); COMMIT; BEGIN IMMEDIATE; DROP TABLE held_probe; COMMIT;");console.log("held");process.stdin.on("end",()=>{d.close();process.exit()});process.stdin.resume()`,
      join(store, "dalbo-db.sqlite"),
    ]);
    p.stderr.on("data", (d) => console.log("holder:", String(d).slice(0, 200)));
    p.stdout.once("data", () =>
      ok(
        () =>
          new Promise((r) => {
            p.once("exit", r);
            p.stdin.end();
          }),
      ),
    );
  });
const init = run("init", "--store", "sqlite");
say("init", init);
let go = when === "first" ? await hold() : null;
const one = run("facts", "migrate");
say(`run 1${go ? ", held" : ""}`, one);
if (go) await go();
const src = go && one.exit !== 0 ? run("facts", "migrate") : one;
const hash = /--reviewed[= ](\S+)/.exec(src.out)?.[1];
console.log("hash given:", hash !== undefined);
if (hash) {
  go = when === "second" ? await hold() : null;
  const two = run("facts", "migrate", "--reviewed", hash);
  say(`run 2${go ? ", held" : ""}`, two);
  if (go) await go();
  say("slices after", run("slices"));
}
process.exit(0);
