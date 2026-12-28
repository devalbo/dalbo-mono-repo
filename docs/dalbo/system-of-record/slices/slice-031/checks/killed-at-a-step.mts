import fs from "node:fs";
import fsp from "node:fs/promises";
import { syncBuiltinESMExports } from "node:module";
import { DatabaseSync, StatementSync } from "node:sqlite";
const at = Number(process.env.TEST_KILLED_AT ?? 0),
  log = process.env.TEST_STEPS ?? "",
  append = fs.appendFileSync;
let n = 0,
  inside = false;
const step = (name) => {
  if (inside || log === "") return;
  inside = true;
  n += 1;
  append(log, `${n} ${name}\n`);
  if (n === at) process.kill(process.pid, "SIGKILL");
  inside = false;
};
for (const [m, names] of [
  [
    fs,
    [
      "writeFileSync",
      "appendFileSync",
      "renameSync",
      "rmSync",
      "unlinkSync",
      "mkdirSync",
      "linkSync",
      "symlinkSync",
    ],
  ],
  [fsp, ["writeFile", "appendFile", "rename", "rm", "unlink", "mkdir", "link", "symlink", "open"]],
])
  for (const k of names) {
    const was = m[k];
    m[k] = function (...a) {
      step(`${k} ${String(a[0]).split("/").pop()}`);
      return was.apply(this, a);
    };
  }
const ex = DatabaseSync.prototype.exec;
DatabaseSync.prototype.exec = function (q) {
  if (!/^\s*(select|pragma)/i.test(q)) step(`exec ${q.slice(0, 18)}`);
  return ex.call(this, q);
};
for (const k of ["run", "all", "get"]) {
  const w = StatementSync.prototype[k];
  StatementSync.prototype[k] = function (...a) {
    const q = this.sourceSQL;
    if (/^\s*(insert|update|delete|begin|commit)/i.test(q)) step(`${k} ${q.slice(0, 18)}`);
    return w.apply(this, a);
  };
}
syncBuiltinESMExports();
