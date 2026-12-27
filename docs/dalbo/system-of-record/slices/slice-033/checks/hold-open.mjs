// Holds a SQLite file as no other connection can open it, for <ms>; run by open-while-held.mjs
import { DatabaseSync } from "node:sqlite";
const [f, ms] = process.argv.slice(2);
const d = new DatabaseSync(f);
d.exec(
  "PRAGMA locking_mode = EXCLUSIVE; PRAGMA journal_mode = WAL; BEGIN IMMEDIATE; INSERT INTO t VALUES (2); COMMIT;",
);
console.log("held");
setTimeout(() => d.close(), Number(ms));
