// node evolu-made-apart.mjs <packages/dalbo> <scratch folder>, both absolute (cl-vk7, 2026-12-22): two starts by one author, 5 to 50 ms apart
import { spawn } from "node:child_process";
import { mkdtempSync, readdirSync } from "node:fs";
import { mkdir } from "node:fs/promises";
import { join } from "node:path";
const [pkg, scratch] = process.argv.slice(2);
const one = join(import.meta.dirname, "evolu-made-apart-one.mjs");
const go = (folder, at, clear) =>
  new Promise((r) => {
    const p = spawn(process.execPath, [one, pkg, folder, "cl-new", "apart", String(at), clear]);
    let s = "";
    p.stdout.on("data", (d) => (s += d));
    p.stderr.on("data", (d) => (s += d));
    p.on("close", () => r(s.trim()));
  });
for (const clear of ["keeps", "clears"]) {
  const tally = {};
  const errors = new Set();
  for (const lag of [5, 10, 15, 20, 25, 30, 35, 40, 45, 50]) {
    const f = join(mkdtempSync(join(scratch, "t-")), "dalbo-db-evolu");
    await mkdir(f);
    const at = Date.now() + 700;
    for (const o of await Promise.all([go(f, at, clear), go(f, at + lag, clear)])) {
      let k;
      try {
        const x = JSON.parse(o);
        k = x.error ? "ERROR" : (x.linked ?? "found it there");
        if (x.error)
          errors.add(x.error.replaceAll(f, "<folder>").replace(/-.{22}\.db/g, "-<id>.db"));
      } catch {
        k = "CRASH";
        errors.add(o.slice(0, 200));
      }
      tally[k] = (tally[k] ?? 0) + 1;
    }
    const n = readdirSync(f).filter((x) => x.endsWith(".db")).length;
    if (n !== 1) tally[`${n} dbs`] = (tally[`${n} dbs`] ?? 0) + 1;
  }
  console.log(
    `two, 5 to 50 ms apart, each ${clear} the other's making folder:`,
    JSON.stringify(tally),
  );
  for (const e of errors) console.log("   ", e.slice(0, 220));
}
