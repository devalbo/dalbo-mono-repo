// main's dalbo and the branch's, on throwaway stores of each of the seven kinds: what each prints, exits with and reports.
import { spawn } from "node:child_process";
import { mkdtemp, mkdir, writeFile, readFile, readdir, rm, chmod, appendFile, cp, truncate } from "node:fs/promises";
import { existsSync, realpathSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
import { tmpdir } from "node:os";
import { join } from "node:path";

const HOME = "/Users/ajb/Projects/devalbo.com";
const [,, onlyKind, onlyCase] = process.argv;
const DALBO = { main: `${HOME}/dalbo-mono-repo-rv1-062e-base/packages/dalbo/bin/dalbo.ts`, branch: `${process.env.BRANCH ?? `${HOME}/dalbo-mono-repo-062e`}/packages/dalbo/bin/dalbo.ts` };
const GIT = `${HOME}/dalbo-mono-repo-062e/packages/dalbo/tests/helpers/git/standIn`;
const { writeState, START } = await import(`${GIT}/state.ts`);
const J = "jsonl-fs";
const KINDS = { s: ["sqlite"], e: ["evolu"], j: [J], se: ["sqlite", "evolu"], sj: ["sqlite", J], ej: ["evolu", J], sej: ["sqlite", "evolu", J] };

let running = 0; const queue = [];
const slot = async (run) => { if (running >= (Number(process.env.SLOTS) || 3)) await new Promise((r) => queue.push(r)); running += 1; try { return await run(); } finally { running -= 1; queue.shift()?.(); } };

const exec = (bin, cwd, args, env) => slot(() => new Promise((done) => {
  const child = spawn(process.execPath, [bin, ...args], { cwd, env, stdio: ["ignore", "pipe", "pipe"] });
  let out = "", err = "";
  child.stdout.on("data", (d) => (out += d)); child.stderr.on("data", (d) => (err += d));
  child.on("close", (code) => done({ code, out, err }));
}));

const envFor = (top, more = {}) => ({
  PATH: `${top}/git-bin:${process.env.PATH}`, HOME: `${top}/home`, TMPDIR: process.env.TMPDIR, NO_COLOR: "1",
  TEST_DALBO_STORE_DIR: `${top}/ws/store`, TEST_DALBO_SYNC_WAIT_MS: "200", TEST_DALBO_LOCK_WAIT_MS: "700",
  TEST_DALBO_TROUBLE_MS: "600000", DALBO_RELAY: "ws://localhost:9/", DALBO_AUTHOR: "cl-rv1", DALBO_CLANKER: "cl-rv1", ...more,
});

// Ids, times and folders out.
const scrub = (text, top) => text
  .replaceAll(realpathSync(top), "<top>").replaceAll(top, "<top>")
  .replace(/\d{4}-\d\d-\d\d[T ]\d\d:\d\d(:\d\d(\.\d+)?)?Z?/g, "<time>").replace(/\d{8}T\d{6,9}Z?/g, "<time>").replace(/\d{4}-\d\d-\d\d/g, "<day>").replace(/\b\d\d:\d\d(:\d\d)?\b/g, "<clock>")
  .replace(/\b(added|assigned|set|labelled(?: \S+)?|copied|there already:?) (?=[A-Za-z0-9_-]*[A-Z0-9_])[A-Za-z0-9_-]{8}(?= to )/g, "$1 <id>")
  .replace(/\b(process|pid) \d+/g, "$1 <pid>").replace(/-\d+\.json/g, "-<pid>.json")
  .replace(/\b[A-Za-z0-9_-]{22}\b/g, "<id>").replace(/\b[0-9a-f]{12}\b|\b[0-9a-f]{40}\b|\b[0-9a-f]{64}\b/g, "<hash>")
  .replace(/\b\d+(\.\d+)?( ?)(ms|s|KB|MB|GB)\b/g, "<n>$2$3").replace(/frozen-062e|dalbo-mono-repo-062e|dalbo-mono-repo-rv1-062e-base|dalbo-mono-repo(?=\/)/g, "<repo>");

// A report, its measures out: every key that's a number, an id or a time.
const VARIES = /^(at|began|ended|pid|process|id|run|load|free|when|commit|dalbo|version|cpus?|memory|.*Ms|.*Bytes|took|longest|steps|machine|since)$/;
const without = (value) => Array.isArray(value) ? value.map(without) : value && typeof value === "object"
  ? Object.fromEntries(Object.entries(value).filter(([k]) => !VARIES.test(k)).map(([k, v]) => [k, without(v)])) : typeof value === "number" && value > 50 ? "<n>" : value;
const reportsIn = async (top) => {
  const at = join(top, "ws", "trouble"); const found = [];
  for (const dir of [at, join(top, "ws", "store", "trouble")]) if (existsSync(dir)) for (const name of (await readdir(dir)).sort()) {
    try { found.push(without(JSON.parse(await readFile(join(dir, name), "utf8")))); } catch (e) { found.push({ unread: name }); }
    await rm(join(dir, name), { force: true });
  }
  return scrub(JSON.stringify(found, null, 1), top);
};

const made = async (which, holds) => {
  const top = realpathSync(await mkdtemp(join(tmpdir(), `cmp-${which}-`)));
  const ws = join(top, "ws");
  await mkdir(join(top, "home"), { recursive: true }); await mkdir(join(top, "git-bin")); await mkdir(ws);
  await writeFile(join(ws, "pnpm-workspace.yaml"), "packages: []\n"); await writeFile(join(ws, "package.json"), '{"name":"dalbo-mono-repo"}');
  const state = join(top, "git-bin"); writeState(state, { ...START, top: ws, index: {}, commits: [] });
  await writeFile(join(state, "git"), `#!/bin/sh\nexec "${process.execPath}" "${GIT}/gitProcess.ts" "${state}" "$@"\n`); await chmod(join(state, "git"), 0o755);
  const kind = holds.length === 1 ? holds[0] : holds.length === 3 || holds.includes(J) ? "trio" : "parity";
  const root = kind === "trio" || kind === J ? ["--root", "records"] : [];
  const init = await exec(DALBO.main, ws, ["init", "--store", kind, ...root], envFor(top));
  if (init.code !== 0) throw new Error(`init ${kind}: ${init.err}${init.out}`);
  if (kind === "trio" && holds.length === 2) {
    const at = join(ws, "store", "dalbo-store.json"); const config = JSON.parse(await readFile(at, "utf8"));
    config.stores = config.stores.filter((s) => s.type === "parity" || holds.includes(s.type)); config.stores.find((s) => s.type === "parity").config.stores = holds;
    await writeFile(at, JSON.stringify(config, null, 2));
    for (const [n, f] of [["sqlite", "dalbo-db.sqlite"], ["evolu", "dalbo-db-evolu"]]) if (!holds.includes(n)) await rm(join(ws, "store", f), { recursive: true });
  }
  return top;
};

const waits = async (top) => { const all = []; for (const f of (await readdir(join(top, "ws"))).filter((n) => n.includes("pending"))) all.push(...(await readFile(join(top, "ws", f), "utf8")).split("\n").filter(Boolean).map((l) => { const r = JSON.parse(l); return `${r.fact.invokedBecause}: ${JSON.stringify(r.missing)}`; })); return all; };
for (const [first, second] of [["branch", "main"], ["main", "branch"]]) {
  const top = await made("mixed", KINDS.sej); const ws = join(top, "ws");
  const go = async (which, args, more) => { const r = await exec(DALBO[which], ws, args, envFor(top, more)); if (r.code) console.log("FAILED", which, args.join(" "), r.err); };
  await go(first, ["slices", "--because", "a read"]);
  await go(first, ["slice", "add", "--name", "a", "--because", "one alone"], { DALBO_STORE: "sqlite" });
  console.log(`${first} wrote:`, await waits(top));
  await go(second, ["facts", "copy", "--because", "the copy"]);
  await go(second, ["slice", "add", "--name", "b", "--because", "the next"]);
  console.log(`${second} left:`, await waits(top));
  const db = new DatabaseSync(join(ws, "store", "dalbo-db.sqlite")); const { name } = db.prepare("select name from sqlite_master where name like 'command%an%' or name like 'commandRan'").get();
  console.log("in SQLite:", db.prepare(`select * from "${name}"`).all().map((r) => Object.values(r).find((v) => /^(a read|one alone|the copy|the next)$/.test(String(v)))).sort().join(", ")); db.close();
  const lines = []; for (const f of await readdir(join(ws, "records"), { recursive: true })) if (f.endsWith(".jsonl")) lines.push(...(await readFile(join(ws, "records", f), "utf8")).split("\n").filter((l) => /commandRan|commandName/.test(l)).map((l) => /a read|one alone|the copy|the next/.exec(l)?.[0]));
  console.log("in the logs:", lines.sort().join(", "));
  await rm(top, { recursive: true, force: true });
}
