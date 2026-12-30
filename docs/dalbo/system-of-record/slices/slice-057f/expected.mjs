// what each test says: its title, and what each `expect` in it is held to; the code before beside the code now
import { execFileSync } from "node:child_process"; import { createRequire } from "node:module"; import { readFileSync } from "node:fs";
const [before, now, ...folders] = process.argv.slice(2);
const { parseSync } = await import(createRequire(`${process.cwd()}/packages/lint/package.json`).resolve("oxc-parser"));
const git = (...a) => execFileSync("git", a, { encoding: "utf8", maxBuffer: 1e9 });
const rootOf = (n) => n?.name ?? (n && (n.object ?? n.callee ?? n.tag ?? n.argument ?? n.expression) ? rootOf(n.object ?? n.callee ?? n.tag ?? n.argument ?? n.expression) : "");
const says = (rev) => { const out = new Map(); const files = git("ls-tree", "-r", "--name-only", rev, ...folders).split("\n").filter((f) => /\.ts$/.test(f));
  for (const f of files) { const text = git("show", `${rev}:${f}`); const { program } = parseSync(f, text); const flat = (n) => text.slice(n.start, n.end).replace(/\s+/g, " ").replace(/, ?([)\]}])/g, "$1").replace(/([([{]) /g, "$1").replace(/ ([)\]}])/g, "$1");
    const add = (k) => out.set(k, (out.get(k) ?? 0) + 1);
    const walk = (n) => { if (Array.isArray(n)) return n.forEach(walk); if (!n || typeof n !== "object") return; if (n.type === "CallExpression") { const c = n.callee; if (c.type === "Identifier" && c.name === "it") add(`it ${flat(n.arguments[0])}`); else if (c.type === "CallExpression" && rootOf(c) === "it") add(`it ${flat(n.arguments[0])}`); if (c.type === "MemberExpression" && rootOf(c) === "expect" && c.property.name !== "poll") add(`${text.slice(c.object.end, c.end)}(${n.arguments.map(flat).join(", ")})`); } for (const [k, v] of Object.entries(n)) if (k !== "parent") walk(v); };
    walk(program.body); } return out; };
const a = says(before), b = says(now); let same = 0;
for (const [k, n] of a) { const m = b.get(k) ?? 0; if (m < n) console.log(`- ${n - m} ${k.slice(0, 230)}`); same += Math.min(n, m); }
for (const [k, m] of b) { const n = a.get(k) ?? 0; if (m > n) console.log(`+ ${m - n} ${k.slice(0, 230)}`); }
console.log(same, "the same");
