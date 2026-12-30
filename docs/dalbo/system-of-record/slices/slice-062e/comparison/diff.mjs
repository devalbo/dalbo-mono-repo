import { readFileSync } from "node:fs";
const [a, b] = ["main", "branch"].map((n) => JSON.parse(readFileSync(new URL(`${n}.json`, import.meta.url), "utf8")));
const keys = Object.keys(a); const groups = new Map(); let differ = 0;
for (const k of keys) { const parts = [...new Set([...Object.keys(a[k]), ...Object.keys(b[k])])].filter((p) => a[k][p] !== b[k][p]); if (!parts.length) continue; differ += 1;
  const g = parts.map((p) => `${p}\n   - ${a[k][p]}\n   + ${b[k][p]}`).join("\n"); const at = groups.get(g) ?? []; at.push(k); groups.set(g, at); }
console.log(`${keys.length} compared, ${differ} differ, in ${groups.size} ways; codes: ${new Set(Object.values(a).flatMap((x) => [...`${x.out}${x.err}`.matchAll(/dalbo: ([A-Z_]{5,}):/g)].map((m) => m[1]))).size}`);
for (const [g, at] of [...groups].sort((x, y) => y[1].length - x[1].length).slice(0, Number(process.argv[2] ?? 12))) console.log(`\n${at.length}: ${at.slice(0, 3).join(" | ")}\n${g.slice(0, 1200)}`);
