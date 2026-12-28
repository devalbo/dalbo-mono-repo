import { createRequire } from "node:module"; import { readFileSync, writeFileSync, mkdtempSync } from "node:fs"; import { execFileSync, spawnSync } from "node:child_process"; import { dirname, resolve, relative, join } from "node:path"; import { tmpdir } from "node:os";
const root = process.cwd(); const { parseSync, Visitor } = await import(createRequire(root + "/packages/lint/package.json").resolve("oxc-parser")); const git = (...a) => execFileSync("git", a, { encoding: "utf8", maxBuffer: 1e8 });
const byName = (f, text) => { const edits = []; const pk = f.split("/").slice(0, 2).join("/"); const see = (node) => { const s = node.source ?? node.argument; const lit = s?.literal ?? s; if (lit?.type !== "Literal" || typeof lit.value !== "string") return; const v = lit.value; if (!v.startsWith("../") && !/^\.\/[^/]+\//.test(v)) return; const m = /^(packages\/[^/]+)\/(src|tests|shared-test|bin)\/(.+\.ts)$/.exec(relative(root, resolve(dirname(f), v))); if (m && m[1] === pk) edits.push([lit.start, lit.end, `"#${m[2]}/${m[3]}"`]); };
  new Visitor({ ImportDeclaration: see, ExportNamedDeclaration: see, ExportAllDeclaration: see, ImportExpression: see, TSImportType: see }).visit(parseSync(f, text).program); for (const [a, b, s] of edits.sort((x, y) => y[0] - x[0])) text = text.slice(0, a) + s + text.slice(b);
  const r = spawnSync("node_modules/.bin/oxfmt", ["--stdin-filepath", f], { input: text, encoding: "utf8" }); if (r.status !== 0) throw new Error(r.stderr); return r.stdout; };
const base = git("merge-base", "HEAD", "MERGE_HEAD").trim();
const movedBy = (to) => new Map(git("diff", "-M", "--diff-filter=R", "--name-status", base, to).trim().split("\n").filter(Boolean).map((l) => l.split("\t")).map(([, from, at]) => [at, from]));
const ours = movedBy("HEAD"), theirs = movedBy("MERGE_HEAD");
// f is where git put it: a side that moved it has it there; the base, and the side that didn't, have it where it was.
const was = (f, n) => { const from = ours.get(f) ?? theirs.get(f); if (from === undefined) return f; return n === 1 ? from : n === 2 ? (ours.has(f) ? f : from) : (theirs.has(f) ? f : from); };
let ok = 0; const left = [];
for (const f of git("diff", "--name-only", "--diff-filter=U").trim().split("\n").filter((x) => x.endsWith(".ts"))) {
  const d = mkdtempSync(join(tmpdir(), "settle-")); const p = [2, 1, 3].map((n) => { const at = join(d, String(n)); writeFileSync(at, byName(was(f, n), git("show", `:${n}:${f}`))); return at; });
  const r = spawnSync("git", ["merge-file", "-p", ...p], { encoding: "utf8" }); writeFileSync(f, r.stdout); if (r.status === 0) { git("add", f); ok++; } else left.push(`${f} (${r.status})`);
}
console.log("settled", ok, "left", left.length, left.join(" "));
