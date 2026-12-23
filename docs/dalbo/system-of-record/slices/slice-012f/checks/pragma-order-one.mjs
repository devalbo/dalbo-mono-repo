import { DatabaseSync } from "node:sqlite";
const [f, order, at] = process.argv.slice(2);
while (Date.now() < Number(at));
try {
  const d = new DatabaseSync(f);
  d.exec(
    order === "now"
      ? "PRAGMA journal_mode = WAL; PRAGMA busy_timeout = 10000;"
      : "PRAGMA busy_timeout = 10000; PRAGMA journal_mode = WAL;",
  );
  d.prepare("select count(*) from t").get();
  d.close();
} catch (e) {
  console.log("locked " + e.errcode);
}
