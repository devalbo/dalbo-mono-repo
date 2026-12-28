import { DatabaseSync } from "node:sqlite";
const [file, ms] = [process.argv[2], Number(process.argv[3])];
const end = Date.now() + ms;
let n = 0;
while (Date.now() < end) {
  const db = new DatabaseSync(file, { timeout: 10000 });
  db.exec("PRAGMA journal_mode = WAL");
  for (let i = 0; i < 5; i += 1) {
    db.exec("BEGIN IMMEDIATE; DELETE FROM list; DELETE FROM pad;");
    const put = db.prepare("INSERT INTO list (name, hash) VALUES (?, ?)");
    for (let k = 0; k < 60; k += 1) put.run(`m${k}`, "x".repeat(64 + (n % 50)));
    db.prepare("INSERT INTO pad VALUES (?)").run("y".repeat(20000 + (n % 7) * 5000));
    db.exec("COMMIT");
    n += 1;
    if (i === 2) db.exec("PRAGMA wal_checkpoint(TRUNCATE)");
  }
  db.close();
}
console.log(`writes ${n}`);
