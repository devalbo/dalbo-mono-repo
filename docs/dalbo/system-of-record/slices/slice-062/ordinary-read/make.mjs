import { DatabaseSync } from "node:sqlite";
const db = new DatabaseSync(process.argv[2]);
db.exec("PRAGMA journal_mode = WAL; CREATE TABLE list (id INTEGER PRIMARY KEY, name TEXT, hash TEXT); CREATE TABLE pad (t TEXT);");
const put = db.prepare("INSERT INTO list (name, hash) VALUES (?, ?)");
for (let k = 0; k < 60; k += 1) put.run(`m${k}`, "x".repeat(64));
db.close();
