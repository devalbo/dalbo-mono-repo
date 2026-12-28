// node folder-held.mjs <packages/dalbo> <scratch folder>, both absolute (cl-rv1, 2026-12-22)
// Each kind of store, its folder's lock held by another process: what a write and a read do.
import { spawn } from "node:child_process";
import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { DatabaseSync } from "node:sqlite";
const [pkg, scratch] = process.argv.slice(2);
const one = async (kind) => {
  const base = mkdtempSync(join(scratch, `${kind}-`));
  const [store, ws] = ["store", "ws"].map((name) => join(base, name));
  mkdirSync(join(ws, "records"), { recursive: true });
  writeFileSync(join(ws, "pnpm-workspace.yaml"), "packages: []\n");
  writeFileSync(join(ws, "package.json"), '{"name":"dalbo-mono-repo"}');
  const run = (...args) =>
    new Promise((done) => {
      const began = performance.now();
      const p = spawn(process.execPath, [join(pkg, "bin/dalbo.ts"), ...args], {
        cwd: ws,
        env: {
          PATH: process.env.PATH,
          HOME: base,
          TEST_DALBO_STORE_DIR: store,
          DALBO_AUTHOR: "devalbo",
        },
      });
      let said = "";
      p.stdout.on("data", (x) => (said += x));
      p.stderr.on("data", (x) => (said += x));
      p.on("exit", (code) =>
        done({ code, s: ((performance.now() - began) / 1000).toFixed(1), said }),
      );
    });
  const say = (what, { code, s, said }) =>
    console.log(
      `${kind}, ${what}: exit ${code}, ${s} s | ${said.split("\n").filter(Boolean).slice(0, 2).join(" / ").slice(0, 170)}`,
    );
  say(
    "init",
    await run("init", "--store", kind, ...(kind === "trio" ? ["--root", join(ws, "records")] : [])),
  );
  const lock = new DatabaseSync(join(store, "dalbo-store.lock"));
  lock.exec("BEGIN EXCLUSIVE");
  say("slices, held", await run("slices"));
  say("slice add, held", await run("slice", "add", "--name", "held"));
  lock.close();
};
await Promise.all(["sqlite", "evolu", "parity", "trio"].map(one));
