// node open-while-held.mjs <scratch folder> (cl-vk7, 2026-12-22): each way of opening, the file held by hold-open.mjs
import { spawn } from "node:child_process";
import { DatabaseSync } from "node:sqlite";
import { join } from "node:path";
const here = import.meta.dirname;
const scratch = process.argv[2];
const read = (d) => d.prepare("select count(*) from t").get();
const opens = {
  "now: journal_mode, then timeout": (f, t) => {
    const d = new DatabaseSync(f);
    d.exec(`PRAGMA journal_mode = WAL; PRAGMA busy_timeout = ${t};`);
    return d;
  },
  "timeout pragma first": (f, t) => {
    const d = new DatabaseSync(f);
    d.exec(`PRAGMA busy_timeout = ${t}; PRAGMA journal_mode = WAL;`);
    return d;
  },
  "timeout option": (f, t) => {
    const d = new DatabaseSync(f, { timeout: t });
    d.exec("PRAGMA journal_mode = WAL;");
    return d;
  },
  "read only, no timeout (readOld, migrations)": (f) => new DatabaseSync(f, { readOnly: true }),
  "read only, timeout option": (f, t) => new DatabaseSync(f, { readOnly: true, timeout: t }),
};
let n = 0;
for (const [name, open] of Object.entries(opens))
  for (const [hold, t] of [
    [400, 5000],
    [1200, 300],
  ]) {
    const out = [];
    for (let i = 0; i < 4; i++) {
      const f = join(scratch, `${process.pid}-${n++}.sqlite`);
      const s = new DatabaseSync(f);
      s.exec("PRAGMA journal_mode = WAL; create table t(a); insert into t values (1)");
      s.close();
      const p = spawn(process.execPath, [join(here, "hold-open.mjs"), f, String(hold)]);
      const done = new Promise((r) => p.once("exit", r));
      await new Promise((r) => p.stdout.once("data", r));
      const at = Date.now();
      try {
        const d = open(f, t);
        read(d);
        out.push(`ok ${Date.now() - at}ms`);
        d.close();
      } catch (e) {
        out.push(`${e.message} ${e.errcode} ${Date.now() - at}ms`);
      }
      await done;
    }
    console.log(`${name} | held ${hold}ms, timeout ${t}ms | ${out.join("; ")}`);
  }
