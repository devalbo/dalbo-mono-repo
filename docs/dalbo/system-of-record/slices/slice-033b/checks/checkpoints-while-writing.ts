/**
 * slice-033b, case 23, by hand: real git in a scratch repo, 50 checkpoints while another process writes, then each
 * commit's files read: every log whole, and every page as that commit's own logs make it. Run with a new, empty folder:
 *
 *   node checkpoints-while-writing.ts <the worktree> <an empty scratch folder>
 *
 * It writes only in that folder, and deletes nothing.
 */
import { execFile, spawn } from "node:child_process";
import { mkdirSync, readdirSync, readFileSync, realpathSync } from "node:fs";
import { join, relative } from "node:path";
import { promisify } from "node:util";

const run = promisify(execFile);
const CHECKPOINTS = 50;
const [worktree = "", given = ""] = process.argv.slice(2);
const scratch = realpathSync(given);
if (readdirSync(scratch).length > 0) throw new Error(`${scratch} isn't empty`);
const top = join(scratch, "repo");
const root = join(top, "docs/record");
mkdirSync(root, { recursive: true });
const cwd = join(worktree, "packages/dalbo");
const env = {
  ...process.env,
  TEST_DALBO_STORE_DIR: join(scratch, "stores"),
  DALBO_AUTHOR: "devalbo",
};
const src = (path: string) => import(join(cwd, "src", path));
const { pagesMade } = await src("facts/json/pages/pagesMade.ts");
const { readIn } = await src("facts/json/jsonRead.ts");
const { jsonFilesAt } = await src("facts/json/jsonFiles.ts");
const { FACTS } = await src("facts/schema.ts");

const git = async (...args: string[]) =>
  (await run("git", ["-C", top, ...args], { maxBuffer: 1e9 })).stdout;
const dalbo = async (...args: string[]) => {
  try {
    return { code: 0, out: (await run("node", ["bin/dalbo.ts", ...args], { cwd, env })).stdout };
  } catch (thrown) {
    const { code, stdout, stderr } = thrown as { code: number; stdout: string; stderr: string };
    return { code, out: `${stdout}${stderr}` };
  }
};

await run("git", ["init", "-q", "-b", "records", top]);
await git("config", "user.name", "test");
await git("config", "user.email", "test@example.invalid");
await git("config", "commit.gpgsign", "false");
await git("config", "core.hooksPath", "/dev/null");
await dalbo("init", "--store", "jsonl-fs", "--root", root);
await dalbo("slice", "add", "--name", "the first");

let writing = true;
const writes = { done: 0, refused: 0, longest: 0 };
const writer = (async () => {
  while (writing) {
    const from = performance.now();
    const { code } = await dalbo("slice", "add", "--name", `n ${String(writes.done)}`);
    writes.longest = Math.max(writes.longest, performance.now() - from);
    if (code === 0) writes.done += 1;
    else writes.refused += 1;
  }
})();

const made = { committed: 0, nothing: 0, other: [] as string[] };
for (let n = 0; n < CHECKPOINTS; n += 1) {
  const { code, out } = await dalbo("records", "checkpoint", "--subject", `records: ${String(n)}`);
  if (code === 0) made.committed += 1;
  else if (out.includes("CHECKPOINT_NOTHING")) made.nothing += 1;
  else made.other.push(out);
}
writing = false;
await writer;

/** Every file of a commit, by name. */
const filesOf = async (commit: string) => {
  const at = join(scratch, "commits", commit);
  mkdirSync(at, { recursive: true });
  await new Promise<void>((resolve, reject) => {
    const from = spawn("git", ["-C", top, "archive", commit]);
    const into = spawn("tar", ["-x", "-C", at]);
    from.stdout.pipe(into.stdin);
    into.on("close", (code) => (code === 0 ? resolve() : reject(new Error("tar"))));
  });
  const files = readdirSync(at, { recursive: true, withFileTypes: true })
    .filter((each) => each.isFile())
    .map((each) => join(each.parentPath, each.name));
  return new Map(
    files.map((file) => [relative(join(at, "docs/record"), file), readFileSync(file, "utf8")]),
  );
};

const wrong: string[] = [];
let rowsLast = 0;
const commits = (await git("log", "--reverse", "--format=%H")).trim().split("\n");
for (const commit of commits) {
  const files = await filesOf(commit);
  const logs = [...files].filter(([name]) => name.endsWith(".log.jsonl"));
  for (const [name, text] of logs) if (!text.endsWith("\n")) wrong.push(`${commit}: ${name} torn`);
  const odd = [...files.keys()].filter(
    (name) => name.endsWith(".writing") || /^store\/(?!.*\.log\.jsonl$)/u.test(name),
  );
  for (const name of odd) wrong.push(`${commit}: ${name} committed`);
  // Read as dalbo reads them, each row checked: a page lists a row's fields in its schema's order.
  const texts = new Map(logs.map(([name, text]) => [name.slice("store/".length), text]));
  const read = readIn(jsonFilesAt(root), FACTS, texts, null) as {
    rows: { type: string; stored: object }[];
  };
  const rows = read.rows.map(({ type, stored }) => ({ type, ...stored }));
  const pages = pagesMade(rows) as { page: string; text: string }[];
  for (const { page, text } of pages)
    if (files.get(page) !== text) wrong.push(`${commit}: ${page} isn't its logs'`);
  if (rows.length < rowsLast) wrong.push(`${commit}: fewer rows than the one before`);
  rowsLast = rows.length;
}
console.log({ writes, made, commits: commits.length, rowsInLast: rowsLast });
console.log(wrong.length === 0 ? "every commit whole" : wrong.slice(0, 20));
process.exitCode = wrong.length === 0 ? 0 : 1;
