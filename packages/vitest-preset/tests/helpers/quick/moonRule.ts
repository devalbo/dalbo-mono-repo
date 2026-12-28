import { execFile } from "node:child_process";
import { chmodSync, existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { delimiter, dirname, join } from "node:path";
import { defaultBranded, type Inferred } from "dalbo-brands";
import { z } from "zod";
import { tempFolder } from "#src/index.ts";

/**
 * slice-031g's rule as moon runs it (QUICK-01): the repo's own quick tasks, only what each runs changed for a line of
 * shell, over three small packages: brands, store-sqlite built on it, and dalbo, which names store-sqlite alone and
 * adds to its unit tests' inputs what the repo's dalbo does (cl-rp1/485#1). moon
 * caches nothing without git, so it's given a stand-in, and no real git is run (cl-rv1/390#3).
 */

const ROOT = join(import.meta.dirname, "..", "..", "..", "..", "..");
export const tasksTextSchema = defaultBranded("TasksText", z.string().min(1)).schema();
export type TasksText = Inferred<typeof tasksTextSchema>;
/** A file of the small workspace, by its path in it. */
const inWorkspaceSchema = defaultBranded("InWorkspace", z.string().min(1)).schema();
export type InWorkspace = z.input<typeof inWorkspaceSchema>;
const ranSchema = z.enum(["brands", "store-sqlite", "dalbo"]);
export type Ran = Inferred<typeof ranSchema>;

/** What moon asks of git: the files there, what `.gitignore` names left out, and each one's hash. */
const STAND_IN = String.raw`#!/usr/bin/env node
const fs = require("fs"), path = require("path"), { createHash } = require("crypto");
const asked = process.argv.slice(2), has = (word) => asked.includes(word);
const ignored = fs.readFileSync(".gitignore", "utf8").split("\n").filter(Boolean);
const hash = (file) => { const text = fs.readFileSync(file); return createHash("sha1").update("blob " + text.length + "\0").update(text).digest("hex"); };
if (has("--version")) console.log("git version 2.50.1");
else if (has("hash-object")) for (const file of fs.readFileSync(0, "utf8").split("\n").filter(Boolean)) console.log(hash(file));
else if (has("ls-files")) {
  const found = [];
  const look = (folder) => { for (const one of fs.readdirSync(folder, { withFileTypes: true })) {
    const at = path.join(folder, one.name);
    if (at === ".git" || ignored.some((name) => ("/" + at + "/").includes("/" + name + "/"))) continue;
    if (one.isDirectory()) look(at); else found.push(at);
  } };
  for (const under of has("--") ? asked.slice(asked.indexOf("--") + 1) : ["."]) if (fs.existsSync(under)) look(under);
  process.stdout.write(found.map((file) => file + "\0").join(""));
} else if (has("--show-current")) console.log("main");
else if (has("--show-toplevel")) console.log(process.cwd());
else if (has("rev-parse")) console.log("a".repeat(40));
`;

const CONTRACT =
  "mkdir -p .check/contract && cat src/index.ts $(cat built-on.txt) > .check/contract/index.d.ts && cat .check/contract/index.d.ts > .check/contract.sum && : > .check/contract.why";
const UNIT = "basename $PWD >> ../../ran.log";
/** `tasks` with what the two run changed, and nothing else: their inputs, outputs and what they wait on are the repo's. */
const standingIn = (tasks: TasksText): TasksText => {
  const [before, ...parts] = tasks.split(/^ {2}(?=[\w-]+:$)/mu);
  return tasksTextSchema.parse(
    [
      before,
      ...parts.map((part) => {
        const script = part.startsWith("contract:") ? CONTRACT : UNIT;
        const [name, ...rest] = part.split("\n");
        const kept = rest.filter((line) => !/^ {4}(?:command|args|script|env):/u.test(line));
        return [name, `    script: ${JSON.stringify(script)}`, ...kept].join("\n");
      }),
    ].join("  "),
  );
};

const USES: Readonly<Record<Ran, readonly Ran[]>> = {
  brands: [],
  "store-sqlite": ["brands"],
  dalbo: ["store-sqlite"],
};

/** The shell's environment without moon's own: run by moon, as `pnpm check` runs this, the moon within took the outer one's workspace. */
const outsideMoon = (): NodeJS.ProcessEnv =>
  Object.fromEntries(Object.entries(process.env).filter(([name]) => !name.startsWith("MOON_")));

/** What a package's own `moon.yml` adds to `quick-unit`, and the groups of files it may name. */
const addedBy = (own: TasksText): TasksText => {
  const groups = /^fileGroups:\n(?:(?: .*)?\n)+/mu.exec(own)?.[0] ?? "";
  const added = own.split(/^ {2}(?=[\w-]+:$)/mu).find((part) => part.startsWith("quick-unit:\n"));
  if (added === undefined) throw new Error("it adds nothing to quick-unit");
  // Up to where the task ends, and a comment on the next begins.
  return tasksTextSchema.parse(`${groups}tasks:\n  ${added.replace(/^ {2}#[\s\S]*/mu, "")}`);
};

interface Workspace {
  readonly write: (path: InWorkspace, text: z.input<typeof tasksTextSchema>) => void;
  readonly ran: () => Promise<readonly Ran[]>;
}
/** The small workspace under `tasks`, its dalbo with what `dalbos` adds: write a file of it, or run every `quick-unit` and hear which ran. */
export const quickWorkspace = (tasks: TasksText, dalbos: TasksText): Workspace => {
  const folder = tempFolder("dalbo-quick-");
  const write: Workspace["write"] = (path, text) => {
    const at = join(folder, inWorkspaceSchema.parse(path));
    mkdirSync(dirname(at), { recursive: true });
    writeFileSync(at, text);
  };
  write(".gitignore", ".check\ncache\nran.log\nbin-of-git\n");
  write(".git/HEAD", "ref: refs/heads/main\n");
  write(".git/config", "[core]\n\trepositoryformatversion = 0\n");
  write("bin-of-git/git", STAND_IN);
  chmodSync(join(folder, "bin-of-git", "git"), 0o755);
  write(".moon/workspace.yml", 'projects: ["packages/*"]\n');
  write(".moon/tasks/quick.yml", standingIn(tasks));
  write("pnpm-lock.yaml", "lock 1\n");
  for (const [name, uses] of Object.entries(USES)) {
    const own = name === "dalbo" ? addedBy(dalbos) : "";
    write(
      `packages/${name}/moon.yml`,
      `tags: ["library"]\ndependsOn: ${JSON.stringify(uses)}\n${own}`,
    );
    write(`packages/${name}/package.json`, "{}\n");
    write(`packages/${name}/built-on.txt`, uses.map((used) => `../${used}/src/index.ts`).join(" "));
    for (const file of ["src/index.ts", "src/inside.ts", "shared-test/index.ts", "tests/a.test.ts"])
      write(`packages/${name}/${file}`, `${file} 1\n`);
  }
  write("packages/store-sqlite/src/migrations/one.sql", "one 1\n");
  const log = join(folder, "ran.log");
  const ran = async (): Promise<readonly Ran[]> => {
    writeFileSync(log, "");
    const { promise, resolve, reject } = Promise.withResolvers<null>();
    const path = `${join(folder, "bin-of-git")}${delimiter}${process.env["PATH"]}`;
    execFile(
      join(ROOT, "node_modules", ".bin", "moon"),
      ["run", ":quick-unit"],
      { cwd: folder, env: { ...outsideMoon(), PATH: path } },
      (failed, stdout) => {
        if (failed === null) resolve(null);
        else reject(new Error(`moon: ${stdout}`, { cause: failed }));
      },
    );
    await promise;
    const lines = existsSync(log) ? readFileSync(log, "utf8").split("\n").filter(Boolean) : [];
    return z.array(ranSchema).parse(lines.toSorted());
  };
  return { write, ran };
};
