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

const P = (top, file) => join(top, "ws", "store", file);
const PLAIN = [["slices"], ["slice", "add", "--name", "one more"], ["slice", "add", "--name", "one more"], ["slice", "assign", "slice-001", "cl-vk7"], ["slice", "set", "slice-001", "--state", "building"], ["sliks", "tx", "hello", "--to", "cl-vk7"], ["label", "cl-vk7/1", "accepted"], ["label", "cl-vk7/1", "accepted"], ["label", "cl-vk7/1", "nonsense"], ["label", "cl-vk7/9", "accepted"],
  ["slice", "set", "slice-001", "--state", "nonsense"], ["slice", "set", "slice-404", "--state", "building"], ["slices"], ["poll", "--self"], ["status"], ["pages", "render", "--check"], ["pages", "render"], ["records", "checkpoint", "--subject", "records: a line"], ["records", "checkpoint", "--subject", "records: a line"], ["facts", "copy"], ["facts", "export", "out.zip"], ["config"], ["usage", "--command", "slices"], ["usage", "--trouble"], ["view", "roadmap"]];
const AFTER = [["slices"], ["slice", "add", "--name", "two"], ["sliks", "tx", "hi", "--to", "cl-vk7"], ["label", "cl-vk7/1", "accepted"], ["poll", "--self"], ["pages", "render"], ["records", "checkpoint", "--subject", "records: x"], ["facts", "copy"], ["slices"], ["facts", "migrate"]];
const FIRST = [["sliks", "tx", "to be labelled", "--to", "cl-rv1", "--author", "cl-vk7"], ["slice", "add", "--name", "zero"], ["sliks", "tx", "hello", "--to", "cl-vk7"]];
const logsUnder = async (top) => (await readdir(join(top, "ws", "records"), { recursive: true })).filter((f) => f.endsWith(".jsonl")).map((f) => join(top, "ws", "records", f)).sort();
const alone = (store) => ({ needs: (h) => h.length > 1 && h.includes(store), run: AFTER, before: async (top, run) => { await run(["slice", "add", "--name", "alone"], { DALBO_STORE: store }); } });
const with_ = (store, before) => ({ needs: (h) => h.includes(store), run: AFTER, before });
const undo = [];
const CASES = {
  plain: { needs: () => true, run: PLAIN },
  oneOnlySqlite: { needs: (h) => h.length > 1 && h.includes("sqlite"), run: PLAIN.slice(0, 13), env: { DALBO_STORE: "sqlite" } },
  oneOnlyEvolu: { needs: (h) => h.length > 1 && h.includes("evolu"), run: PLAIN.slice(0, 13), env: { DALBO_STORE: "evolu" } },
  oneOnlyJson: { needs: (h) => h.length > 1 && h.includes(J), run: PLAIN.slice(0, 13), env: { DALBO_STORE: J } },
  unknownWords: { needs: () => true, run: [["slice", "assign", "slice-001", "nobody-here"], ["slice", "add", "--name", "x", "--owner", "nobody-here"], ["slice", "add", "--name", "x", "--author", "nobody-here"], ["sliks", "tx", "hi", "--to", "nobody-here"], ["sliks", "tx", "hi", "--to", "cl-vk7", "--label", "nonsense"], ["label", "cl-vk7/1", "declined"], ["slices", "--author", "nobody-here"]] },
  notHeld: { needs: () => true, run: [["slices"], ["slice", "add", "--name", "x"]], env: { DALBO_STORE: "nonsense" } },
  aloneSqlite: alone("sqlite"), aloneEvolu: alone("evolu"), aloneJson: alone(J),
  sqliteGarbage: with_("sqlite", (top) => writeFile(P(top, "dalbo-db.sqlite"), "this is no database, whoever says so".repeat(40))),
  sqliteGone: with_("sqlite", (top) => rm(P(top, "dalbo-db.sqlite"))),
  sqliteReadOnly: with_("sqlite", (top) => chmod(P(top, "dalbo-db.sqlite"), 0o444)),
  sqliteUnreadable: with_("sqlite", (top) => chmod(P(top, "dalbo-db.sqlite"), 0o000)),
  sqliteNoTable: with_("sqlite", (top) => { const db = new DatabaseSync(P(top, "dalbo-db.sqlite")); const [t] = db.prepare("select name from sqlite_master where type='table' and name like 'slice%'").all(); db.exec(`drop table "${t.name}"`); db.close(); }),
  sqliteLocked: { ...with_("sqlite", (top) => { const db = new DatabaseSync(P(top, "dalbo-db.sqlite")); db.exec("begin exclusive"); undo.push(() => db.close()); }), run: AFTER.slice(0, 7) },
  evoluGone: with_("evolu", (top) => rm(P(top, "dalbo-db-evolu"), { recursive: true })),
  evoluSecretCut: with_("evolu", async (top) => { for (const f of await readdir(P(top, "dalbo-db-evolu/authors"))) if (f.endsWith(".secret")) await writeFile(P(top, `dalbo-db-evolu/authors/${f}`), "short"); }),
  evoluGarbage: with_("evolu", async (top) => { for (const f of await readdir(P(top, "dalbo-db-evolu"), { recursive: true })) if (/\.(db|sqlite)$/.test(f)) await writeFile(P(top, `dalbo-db-evolu/${f}`), "no database at all, this".repeat(200)); }),
  evoluReadOnly: with_("evolu", async (top) => { for (const f of await readdir(P(top, "dalbo-db-evolu"), { recursive: true })) await chmod(P(top, `dalbo-db-evolu/${f}`), /\./.test(f) ? 0o444 : 0o555); await chmod(P(top, "dalbo-db-evolu"), 0o555); }),
  jsonBadLine: with_(J, async (top) => { const [f] = await logsUnder(top); await appendFile(f, "{not json\n"); }),
  jsonGone: with_(J, (top) => rm(join(top, "ws", "records", "store"), { recursive: true })),
  jsonRootGone: with_(J, (top) => rm(join(top, "ws", "records"), { recursive: true })),
  jsonReadOnly: with_(J, async (top) => { const all = (await readdir(join(top, "ws", "records"), { recursive: true, withFileTypes: true })); for (const e of all) await chmod(join(e.parentPath, e.name), e.isDirectory() ? 0o555 : 0o444); await chmod(join(top, "ws", "records"), 0o555); }),
  jsonConflict: with_(J, async (top) => { const [f] = await logsUnder(top); await writeFile(f, `<<<<<<< a\n${await readFile(f, "utf8")}=======\n>>>>>>> b\n`); }),
  folderReadOnly: { needs: () => true, run: AFTER, before: (top) => chmod(join(top, "ws", "store"), 0o555) },
  configNewer: { needs: () => true, run: AFTER.slice(0, 5), before: async (top) => { const at = P(top, "dalbo-store.json"); await writeFile(at, (await readFile(at, "utf8")).replace(/"format": ?1/, '"format": 2')); } },
  configBroken: { needs: () => true, run: AFTER.slice(0, 5), before: (top) => writeFile(P(top, "dalbo-store.json"), "{") },
  configVersion: { needs: () => true, run: AFTER, before: async (top) => { const at = P(top, "dalbo-store.json"); const c = JSON.parse(await readFile(at, "utf8")); for (const s of c.stores) if (s.version) s.version = "20300101000000_later"; await writeFile(at, JSON.stringify(c)); } },
};

const oneSide = async (which, base, test) => {
  const top = realpathSync(await mkdtemp(join(tmpdir(), `cmp-${which}-`)));
  await cp(base, top, { recursive: true });
  // the config and the stand-in git hold their folders whole
  for (const f of ["ws/store/dalbo-store.json", "git-bin/state.json", "git-bin/git"]) if (existsSync(join(top, f))) await writeFile(join(top, f), (await readFile(join(top, f), "utf8")).replaceAll(base, top));
  await chmod(join(top, "git-bin", "git"), 0o755);
  const run = (args, more) => exec(DALBO[which], join(top, "ws"), args, envFor(top, more));
  const said = [];
  if (test.before) await test.before(top, run);
  await reportsIn(top);
  for (const args of test.run) {
    const { code, out, err } = await run(args, test.env);
    said.push({ args: args.join(" "), code, out: scrub(out, top), err: scrub(err, top), reports: await reportsIn(top) });
  }
  const pend = (await readdir(join(top, "ws"))).filter((f) => f.includes("pending")).sort();
  const lines = []; for (const f of pend) for (const l of (await readFile(join(top, "ws", f), "utf8")).split("\n").filter(Boolean)) { try { const r = JSON.parse(l); lines.push(`${r.fact?.commandName} missing ${JSON.stringify(r.missing)} locks ${JSON.stringify(r.locks?.missing)}`); } catch { lines.push("torn"); } }
  said.push({ args: "(what waits)", code: 0, out: lines.sort().join("\n"), err: "", reports: "" });
  spawn("chmod", ["-R", "u+rwX", top]).on("close", () => void rm(top, { recursive: true, force: true }));
  return said;
};

const bases = {};
await Promise.all(Object.entries(KINDS).filter(([k]) => !onlyKind || onlyKind === "all" || k === onlyKind).map(async ([k, holds]) => {
  bases[k] = await made(`base-${k}`, holds);
  for (const args of FIRST) { const r = await exec(DALBO.main, join(bases[k], "ws"), args, envFor(bases[k])); if (r.code !== 0) throw new Error(`${k} ${args.join(" ")}: ${r.out}${r.err}`); }
}));
const codes = {}; let compared = 0, differ = 0; const all = [];
await Promise.all(Object.keys(bases).flatMap((k) => Object.entries(CASES).filter(([n, c]) => c.needs(KINDS[k]) && (!onlyCase || n === onlyCase)).map(async ([name, test]) => {
  const [a, b] = await Promise.all([oneSide("main", bases[k], test), oneSide("branch", bases[k], test)]);
  console.log(`did ${k} ${name}`);
  a.forEach((was, i) => {
    compared += 1; const now = b[i];
    for (const [, c] of `${was.out}${was.err}${was.reports}`.matchAll(/\b([A-Z]{3,}(?:_[A-Z]+)+)\b/g)) codes[c] = (codes[c] ?? 0) + 1;
    const parts = ["code", "out", "err", "reports"].filter((p) => was[p] !== now[p]);
    if (parts.length) { differ += 1; all.push(`== ${k} ${name}: dalbo ${was.args}: ${parts.join(", ")}\n${parts.map((p) => `--- main ${p}\n${was[p]}\n+++ branch ${p}\n${now[p]}`).join("\n")}\n`); }
  });
  if (process.env.SHOW) all.push(a.map((x) => `# ${k} ${name}: ${x.args} -> ${x.code}\n${x.out}${x.err}${x.reports}`).join("\n"));
})));
for (const close of undo) close();
for (const base of Object.values(bases)) await rm(base, { recursive: true, force: true });
await writeFile(join(import.meta.dirname, "differ.txt"), all.sort().join("\n"));
console.log(`${compared} compared, ${differ} differ; codes seen: ${Object.entries(codes).map(([c, n]) => `${c} ${n}`).join(", ")}`);
