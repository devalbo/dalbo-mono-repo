// Trial, not kept: what of a hold's pages is working them out, no file written. node pages.ts <root>
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { PAGES } from "#src/pages/pagesMade.ts";
const root = join(process.argv[2]!, "store");
const rows = (readdirSync(root, { recursive: true }) as string[]).filter((f) => f.endsWith(".log.jsonl")).flatMap((f) => readFileSync(join(root, f), "utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l))) as any[];
const at = <T>(n: string, f: () => T): T => { const t = performance.now(); const r = f(); console.log(n, Math.round(performance.now() - t), "ms"); return r; };
const last = rows.filter((r) => r.type === "slikWritten").at(-1);
const mine = rows.filter((r) => r.id === last.id || r.slikId === last.id);
for (const go of [1, 2]) {
  console.log("go", go, "rows", rows.length);
  const pages = at("which pages it touches", () => PAGES.touched(mine, rows));
  const read = at("the rows read for the pages", () => PAGES.of(rows));
  for (const p of pages) at(`  text of ${p}`, () => read.textOf(p)?.length);
}
