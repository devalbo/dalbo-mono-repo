import { spawn } from "node:child_process";
import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from "node:fs";
import { join } from "node:path";
const [bin, base] = process.argv.slice(2);
const run = (ws, args, me) =>
  new Promise((r) => {
    const env = {
      PATH: process.env.PATH,
      HOME: ws,
      NO_COLOR: "1",
      TEST_DALBO_STORE_DIR: join(ws, "store"),
      DALBO_AUTHOR: me,
      DALBO_CLANKER: me,
    };
    const p = spawn(process.execPath, [bin, ...args], { cwd: ws, env });
    let s = "";
    p.stdout.on("data", (d) => (s += d));
    p.stderr.on("data", (d) => (s += d));
    p.on("close", (code) => r({ code, s }));
  });
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const samples = new Map();
for (const known of [false, true]) {
  const N = 8;
  for (const lag of [0, 15, 30, 50, 75, 100]) {
    const t = {};
    for (let i = 0; i < N; i++) {
      const ws = mkdtempSync(join(base, "race-"));
      writeFileSync(join(ws, "pnpm-workspace.yaml"), "packages: []\n");
      writeFileSync(join(ws, "package.json"), '{"name":"dalbo-mono-repo"}');
      mkdirSync(join(ws, "root"));
      await run(
        ws,
        ["init", "--store", "trio", "--root", join(ws, "root"), "--author", "devalbo"],
        "devalbo",
      );
      if (known)
        for (const a of ["cl-albo1", "cl-ops1"])
          await run(ws, ["sliks", "tx", "first", "--to", "cl-rv1"], a);
      const both = await Promise.all([
        run(ws, ["sliks", "tx", "a", "--to", "cl-rv1"], "cl-albo1"),
        wait(lag).then(() => run(ws, ["sliks", "tx", "b", "--to", "cl-rv1"], "cl-ops1")),
      ]);
      for (const x of both) {
        const k =
          x.code === 0
            ? "ok"
            : x.s.includes("STORE_PARITY")
              ? "STORE_PARITY"
              : x.s.includes("database is locked")
                ? "locked"
                : "exit " + x.code;
        t[k] = (t[k] ?? 0) + 1;
        if (k !== "ok" && !samples.has(k)) samples.set(k, x.s);
      }
      if (both.some((x) => x.code !== 0)) {
        const after = await run(ws, ["sliks", "--author", "cl-rv1"], "cl-rv1");
        const k = "after:" + (after.code === 0 ? "store reads" : after.s.split("\n")[0]);
        t[k] = (t[k] ?? 0) + 1;
      }
      rmSync(ws, { recursive: true });
    }
    console.log(`known=${known} lag=${lag}ms ${JSON.stringify(t)}`);
  }
}
for (const [k, s] of samples) console.log("=====", k, "\n" + s.slice(0, 2500));
