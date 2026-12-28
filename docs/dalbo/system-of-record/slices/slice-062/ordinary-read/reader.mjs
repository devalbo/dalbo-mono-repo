import { DatabaseSync } from "node:sqlite";
import { pathToFileURL } from "node:url";
const [file, ms, way] = [process.argv[2], Number(process.argv[3]), process.argv[4]];
const end = Date.now() + ms;
const seen = { right: 0, short: 0 };
let slowest = 0;
while (Date.now() < end) {
  const from = performance.now();
  try {
    const url = pathToFileURL(file);
    url.search = "?immutable=1";
    const db = way === "ordinary" ? new DatabaseSync(file, { timeout: 10000 }) : new DatabaseSync(url, { readOnly: true });
    try {
      if (way === "ordinary") db.exec("PRAGMA journal_mode = WAL");
      const rows = db.prepare("SELECT name, hash FROM list ORDER BY id").all();
      seen[rows.length === 60 ? "right" : "short"] += 1;
    } finally { db.close(); }
  } catch (error) { const k = `error ${error.errcode}`; seen[k] = (seen[k] ?? 0) + 1; }
  slowest = Math.max(slowest, performance.now() - from);
}
console.log(way, JSON.stringify(seen), `slowest ${slowest.toFixed(0)} ms`);
