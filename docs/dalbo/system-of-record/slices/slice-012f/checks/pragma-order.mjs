import { spawn } from "node:child_process";
import { DatabaseSync } from "node:sqlite";
const dir = process.argv[2];
const one = process.argv[3];
for (const order of ["now", "timeout-first"]) {
  let bad = 0,
    runs = 0;
  const codes = new Set();
  for (let i = 0; i < 40; i++) {
    const f = `${dir}/${order}-${i}.sqlite`;
    const d = new DatabaseSync(f);
    d.exec("PRAGMA journal_mode = WAL; create table t(a); insert into t values(1);");
    d.close();
    const at = Date.now() + 150;
    const outs = await Promise.all(
      [0, 1, 2].map(
        () =>
          new Promise((r) => {
            const p = spawn(process.execPath, [one, f, order, String(at)]);
            let s = "";
            p.stdout.on("data", (x) => (s += x));
            p.on("close", () => r(s));
          }),
      ),
    );
    for (const o of outs) {
      runs++;
      if (o) {
        bad++;
        codes.add(o.trim());
      }
    }
  }
  console.log(`${order}: ${bad}/${runs} refused ${[...codes]}`);
}
