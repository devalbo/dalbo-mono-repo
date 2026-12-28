import { createRequire } from "node:module"; import { readFileSync, writeFileSync, existsSync } from "node:fs"; import { execFileSync } from "node:child_process"; import { dirname, resolve, relative } from "node:path";
const root = process.cwd(); const { parseSync, Visitor } = await import(createRequire(root + "/packages/lint/package.json").resolve("oxc-parser"));
const files = execFileSync("git", ["ls-files", "*.ts", "*.mts"], { encoding: "utf8", maxBuffer: 1e8 }).trim().split("\n").filter((f) => !f.startsWith("archive/"));
const left = new Map(); let n = 0, t = 0;
for (const f of files) {
  const text = readFileSync(f, "utf8"); const edits = []; const r = parseSync(f, text); if (r.errors.length) { left.set("doesn't parse", (left.get("doesn't parse") ?? 0) + 1); continue; }
  const see = (kind) => (node) => { const s = node.source ?? node.argument; const lit = s?.literal ?? s; if (lit?.type !== "Literal" || typeof lit.value !== "string") return; const v = lit.value; if (!v.startsWith("../") && !/^\.\/[^/]+\//.test(v)) return;
    const to = relative(root, resolve(dirname(f), v)); const m = /^(packages\/[^/]+)\/(src|tests|shared-test|bin)\/(.+\.ts)$/.exec(to); const pk = f.split("/").slice(0, 2).join("/");
    if (m && m[1] === pk && existsSync(to)) edits.push([lit.start, lit.end, `"#${m[2]}/${m[3]}"`]); else { const k = `${kind}: ${pk} → ${to.split("/").slice(0, 3).join("/")}${existsSync(to) ? "" : " (not there)"}`; left.set(k, (left.get(k) ?? 0) + 1); } };
  new Visitor({ ImportDeclaration: see("import"), ExportNamedDeclaration: see("export"), ExportAllDeclaration: see("export"), ImportExpression: see("import()"), TSImportType: see("type import()") }).visit(r.program);
  if (edits.length === 0) continue; let out = text; for (const [a, b, s] of edits.sort((x, y) => y[0] - x[0])) out = out.slice(0, a) + s + out.slice(b); writeFileSync(f, out); n += edits.length; t++;
}
console.log(n, "imports in", t, "files; left:"); for (const [k, v] of [...left].sort((a, b) => b[1] - a[1])) console.log(" ", v, k);
