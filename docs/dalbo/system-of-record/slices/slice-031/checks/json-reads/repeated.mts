import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
const src = "../../../../../../../../dalbo-mono-repo/packages/dalbo/src/facts/";
const { readLog } = await import(src + "json/logs.ts");
const { FACTS } = await import(src + "schema.ts");
const root = join(import.meta.dirname, "../../../../store");
const files = readdirSync(root, { recursive: true })
  .map(String)
  .filter((f) => f.endsWith(".jsonl") && !f.includes("journal"));
const memo = process.argv[2] === "memo";
const had = new Map();
const out = [];
for (let i = 0; i < 12; i++) {
  const a = performance.now();
  for (const f of files) {
    const t = readFileSync(join(root, f), "utf8");
    const h = had.get(f);
    if (memo && h?.t === t) continue;
    const rows = readLog(t).rows.map(({ row: { type, id, author, ...x } }) =>
      FACTS[type].safeParse(x),
    );
    had.set(f, { t, rows });
  }
  out.push(Math.round(performance.now() - a));
}
console.log(
  memo ? "kept while unchanged" : "as now",
  out.join(" "),
  "| 4 lists",
  out.slice(0, 4).reduce((a, b) => a + b),
  "| 12 lists",
  out.reduce((a, b) => a + b),
);
