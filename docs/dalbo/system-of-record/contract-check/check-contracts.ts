import { execFileSync, spawnSync } from "node:child_process";
import {
  copyFileSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from "node:fs";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { basename, dirname, join, resolve } from "node:path";
import { pathToFileURL } from "node:url";

/**
 * The contract check: what a contract passes before its design is handed off (the guide's concepts, "Contract check").
 * Run from the main checkout, each contract by its path, with those it builds on:
 *
 *   node ../dalbo-mono-repo-records/docs/dalbo/system-of-record/contract-check/check-contracts.ts <file>.contract.ts …
 *
 * `--on <commit>` first, for a contract over what isn't on `main` yet: it's that commit's code in `main`'s place.
 *
 * It copies `main` as git has it into a scratch folder, puts each contract where its own words say it will be, and there:
 * compiles it, lints it, each error's interface with a class built from it (item 398), looks for a type written `string` or `number`, and tries its examples, `<file>.examples.ts`
 * beside it. A contract that needs a change to code already there has it as `<file>.needs.patch` beside it, made in the
 * scratch folder first. It writes nothing in the repo. By cl-albo1, until dalbo has it (backlog item 240).
 */

const main = process.cwd();
const typed = process.argv.slice(2);
const on = typed[0] === "--on" ? (typed[1] ?? "") : "main";
const given = typed.slice(on === "main" ? 0 : 2).map((path) => resolve(path));
if (given.length === 0 || !existsSync(join(main, "oxlint.config.ts"))) {
  console.error("contract-check: run it from the main checkout, with each contract's path");
  process.exit(2);
}

const scratch = mkdtempSync(join(tmpdir(), "contract-check-"));
process.on("exit", () => rmSync(scratch, { recursive: true, force: true }));
const git = (...words: string[]) =>
  execFileSync("git", ["--no-pager", ...words], { cwd: main, maxBuffer: 1 << 30 });
execFileSync("tar", ["-x", "-C", scratch], {
  input: git(
    "archive",
    on,
    "packages",
    "tsconfig.base.json",
    "oxlint.config.ts",
    "oxlint.dailies.config.ts",
    "package.json",
    "pnpm-workspace.yaml",
  ),
});
symlinkSync(join(main, "node_modules"), join(scratch, "node_modules"));
/** Our own packages are the scratch folder's, so a change one needs is seen by the rest; everything else is as installed. */
const packages = readdirSync(join(scratch, "packages"));
const ours = new Map(
  packages.map((folder) => {
    const read = readFileSync(join(scratch, "packages", folder, "package.json"), "utf8");
    return [(JSON.parse(read) as { name: string }).name, folder];
  }),
);
for (const folder of packages) {
  const installed = join(main, "packages", folder, "node_modules");
  /** One that isn't on `main` yet, by `--on`, has none installed: it gets `packages/limits`' own, and ours. */
  const isNew = !existsSync(installed);
  const modules = isNew ? join(main, "packages/limits/node_modules") : installed;
  const here = join(scratch, "packages", folder, "node_modules");
  mkdirSync(here);
  for (const name of readdirSync(modules)) {
    const own = ours.get(name);
    symlinkSync(
      own === undefined ? join(modules, name) : join(scratch, "packages", own),
      join(here, name),
    );
  }
  /** By `--on`, one that's installed may use one of ours that `main` hasn't yet. */
  if (!isNew && on === "main") continue;
  for (const [name, own] of ours)
    if (own !== folder && !existsSync(join(here, name)))
      symlinkSync(join(scratch, "packages", own), join(here, name));
}

/** A package a contract brings, not there yet: set up as `packages/limits` is, with our packages it may use beside it. */
const newPackage = (folder: string) => {
  if (existsSync(join(scratch, folder))) return;
  mkdirSync(join(scratch, folder, "src"), { recursive: true });
  copyFileSync(
    join(scratch, "packages/limits/tsconfig.json"),
    join(scratch, folder, "tsconfig.json"),
  );
  const here = join(scratch, folder, "node_modules");
  mkdirSync(here);
  const modules = join(scratch, "packages/limits/node_modules");
  for (const name of readdirSync(modules)) symlinkSync(join(modules, name), join(here, name));
  for (const [name, own] of ours)
    if (!existsSync(join(here, name)))
      symlinkSync(join(scratch, "packages", own), join(here, name));
  console.log(`  ${folder} isn't there yet: set up as packages/limits is`);
};

let failed = false;
const say = (what: string, faults: readonly string[], well: string) => {
  failed ||= faults.length > 0;
  console.log(faults.length === 0 ? `  ✓ ${what}: ${well}` : `  ✗ ${what}:`);
  for (const fault of faults) console.log(`      ${fault}`);
};

/** Each contract, where it was put, and its package. A contract says its folder in its own words: `packages/…/src/…`. */
const placed = given.map((from) => {
  const folder = /`(packages\/[\w-]+\/(?:src|tests)(?:\/[\w-]+)*)\/`/u.exec(
    readFileSync(from, "utf8"),
  )?.[1];
  if (folder === undefined) {
    console.error(
      `contract-check: ${from} doesn't say where it will be, as \`packages/<package>/src/<folder>/\``,
    );
    process.exit(2);
  }
  const at = join(folder, basename(from));
  newPackage(folder.split("/").slice(0, 2).join("/"));
  mkdirSync(join(scratch, folder), { recursive: true });
  copyFileSync(from, join(scratch, at));
  const examples = from.replace(/\.contract\.ts$/u, ".examples.ts");
  const examplesAt = existsSync(examples) ? join(folder, basename(examples)) : null;
  if (examplesAt !== null) copyFileSync(examples, join(scratch, examplesAt));
  const needs = from.replace(/\.contract\.ts$/u, ".needs.patch");
  if (existsSync(needs)) {
    execFileSync("patch", ["-p1", "--silent", "-i", needs], { cwd: scratch });
    console.log(`  with ${basename(needs)}, a change it needs in code already there`);
  }
  return { from, at, examplesAt, package: folder.split("/").slice(0, 2).join("/") };
});

const vite = createRequire(join(main, "packages/vitest-preset/package.json")).resolve("vite");
const { parseSync } = (await import(pathToFileURL(vite).href)) as {
  parseSync: (file: string, text: string) => { program: unknown; errors: unknown[] };
};
interface Member {
  readonly key?: { readonly name?: string };
  readonly typeAnnotation?: {
    readonly typeAnnotation?: { readonly literal?: { readonly value?: unknown } };
  };
}
interface ErrorShape {
  readonly type: string;
  readonly id: { readonly name: string };
  readonly extends: readonly { readonly expression: { readonly name?: string } }[];
  readonly body: { readonly body: readonly Member[] };
}
/** A class for each interface that extends `Error`, named by its `name`, or by the interface where it has none: what a builder would write. */
const classOf = ({ id, body }: ErrorShape): string => {
  const named = body.body.find(({ key }) => key?.name === "name")?.typeAnnotation?.typeAnnotation
    ?.literal?.value;
  const name = typeof named === "string" ? named : id.name;
  const has = body.body.flatMap(({ key }) =>
    key?.name === undefined || ["name", "message", "cause", "stack"].includes(key.name)
      ? []
      : [key.name],
  );
  return [
    `export class ${name} extends Error implements Shape${id.name} {`,
    `  override readonly name = "${name}";`,
    ...has.map((each) => `  readonly ${each}: Shape${id.name}["${each}"];`),
    `  constructor(${has.length === 0 ? "" : `given: Pick<Shape${id.name}, ${has.map((each) => `"${each}"`).join(" | ")}>`}) {`,
    `    super("said by the contract check");`,
    ...has.map((each) => `    this.${each} = given.${each};`),
    "  }",
    "}",
  ].join("\n");
};
const errorsIn = (at: string): readonly ErrorShape[] => {
  const { program } = parseSync(at, readFileSync(join(scratch, at), "utf8"));
  return (program as { body: { type: string; declaration?: ErrorShape | null }[] }).body.flatMap(
    ({ declaration }) =>
      declaration?.type === "TSInterfaceDeclaration" &&
      declaration.extends.some(({ expression }) => expression.name === "Error")
        ? [declaration]
        : [],
  );
};
/** A file a class, since the lint has one class to a file. */
const classes = placed.flatMap(({ at }) =>
  errorsIn(at).map((shape) => {
    const from = basename(at);
    const file = join(dirname(at), `built${shape.id.name}.ts`);
    writeFileSync(
      join(scratch, file),
      `import type { ${shape.id.name} as Shape${shape.id.name} } from "./${from}";\n\n${classOf(shape)}\n`,
    );
    return file;
  }),
);
if (classes.length > 0)
  console.log(`  with a class built from each error's interface: ${String(classes.length)}`);
const files = [
  ...placed.flatMap(({ at, examplesAt }) => (examplesAt === null ? [at] : [at, examplesAt])),
  ...classes,
];
const run = (tool: string, words: readonly string[]) => {
  const { status, stdout, stderr } = spawnSync(join(main, "node_modules/.bin", tool), words, {
    cwd: scratch,
    encoding: "utf8",
    maxBuffer: 1 << 28,
  });
  return { status, said: `${stdout}${stderr}` };
};

console.log(`contract-check, against ${on} at ${String(git("rev-parse", on)).trim()}`);

const compiled = [...new Set(placed.map((each) => each.package))].flatMap((folder) => {
  const { status, said } = run("tsc", ["-p", join(folder, "tsconfig.json"), "--pretty", "false"]);
  const lines = said.split("\n").filter((line) => line.trim() !== "");
  return status === 0
    ? []
    : lines.length > 0
      ? lines
      : [`tsc ended ${String(status)} in ${folder}, saying nothing`];
});
say("compiles", compiled, `${String(files.length)} files, with their packages`);

interface Diagnostic {
  readonly filename: string;
  readonly code: string;
  readonly message: string;
  readonly labels: readonly { readonly span: { readonly line: number } }[];
}
/** What oxlint finds in the files, by one of the repo's two settings. */
const lintedBy = (words: readonly string[]): readonly string[] => {
  const { said } = run("oxlint", [...words, "--format", "json", ...files]);
  try {
    const read = JSON.parse(said) as { diagnostics: Diagnostic[]; number_of_files: number };
    return read.number_of_files === files.length
      ? read.diagnostics.map(
          (each) =>
            `${each.filename}:${String(each.labels[0]?.span.line ?? 0)}: ${each.code}: ${each.message}`,
        )
      : [`it read ${String(read.number_of_files)} files of ${String(files.length)}`];
  } catch {
    return [`oxlint's output can't be read: ${said.slice(0, 300)}`];
  }
};
const linted = lintedBy(["--deny-warnings"]);
say("lint", linted, `${String(files.length)} files read, nothing found`);
/** The rules `lint-counts` holds, each package's count only going down, so a new one found here is one the builder can't write. */
const { DAILY_RULES } = (await import(
  pathToFileURL(join(scratch, "packages/lint/src/lintCounts/dailyRules.ts")).href
)) as { DAILY_RULES: readonly { readonly rule: string; readonly mark: string }[] };
/** `unicorn(custom-error-definition)`, as oxlint says it, is `unicorn/custom-error-definition` in the list. */
const isLayout = (line: string) =>
  DAILY_RULES.some(
    ({ rule, mark }) => mark === "layout" && line.includes(`: ${rule.replace("/", "(")}): `),
  );
say(
  "counted rules",
  lintedBy(["--type-aware", "-c", "oxlint.dailies.config.ts"]).filter((line) => !isLayout(line)),
  "nothing found that lint-counts would hold",
);

const nakedIn = (at: string): readonly string[] => {
  const text = readFileSync(join(scratch, at), "utf8");
  const { program, errors } = parseSync(at, text);
  if (errors.length > 0) return [`${at}: doesn't parse`];
  const found: string[] = [];
  const walk = (node: unknown): void => {
    if (Array.isArray(node)) return node.forEach(walk);
    if (typeof node !== "object" || node === null) return;
    const { type, start } = node as { type?: unknown; start?: number };
    if (type === "TSStringKeyword" || type === "TSNumberKeyword") {
      const line = text.slice(0, start).split("\n").length;
      found.push(
        `${at}:${String(line)}: ${type === "TSStringKeyword" ? "string" : "number"}, a naked type`,
      );
    }
    Object.values(node).forEach(walk);
  };
  walk(program);
  return found;
};
say(
  "no naked types",
  placed.flatMap(({ at }) => nakedIn(at)),
  "none written",
);

interface Tried {
  readonly takes: readonly unknown[];
  readonly refuses: readonly unknown[];
}
interface Schema {
  readonly _zod: { readonly def: { readonly type: string } };
  readonly safeParse: (value: unknown) => { readonly success: boolean };
}
/** What needs examples: a shape. A brand or a closed set of words is tried within the shapes that use it. */
const SHAPES = new Set(["object", "union", "array", "record"]);
if (compiled.length > 0) {
  say("examples", ["not tried: it doesn't compile"], "");
} else {
  let count = 0;
  const faults: string[] = [];
  for (const { at, examplesAt } of placed) {
    const exported = (await import(pathToFileURL(join(scratch, at)).href)) as Record<
      string,
      Schema
    >;
    const examples: Record<string, Tried> =
      examplesAt === null
        ? {}
        : (
            (await import(pathToFileURL(join(scratch, examplesAt)).href)) as {
              EXAMPLES: Record<string, Tried>;
            }
          ).EXAMPLES;
    for (const name of Object.keys(examples)) {
      if (!(name in exported)) faults.push(`${at}: an example for ${name}, which it doesn't have`);
    }
    for (const [name, schema] of Object.entries(exported)) {
      if (!name.endsWith("Schema")) continue;
      const tried = examples[name];
      if (tried === undefined) {
        if (SHAPES.has(schema._zod.def.type)) faults.push(`${at}: ${name} has no example`);
        continue;
      }
      if (tried.takes.length === 0 || tried.refuses.length === 0)
        faults.push(`${at}: ${name} needs one it takes and one it refuses`);
      for (const [is, values] of [
        [true, tried.takes],
        [false, tried.refuses],
      ] as const) {
        for (const value of values) {
          count += 1;
          if (schema.safeParse(value).success !== is)
            faults.push(`${at}: ${name} ${is ? "refuses" : "takes"} ${JSON.stringify(value)}`);
        }
      }
    }
  }
  say("examples", faults, `${String(count)} tried, each taken or refused as it says`);
}
console.log(failed ? "contract-check: failed" : "contract-check: passed");
process.exitCode = failed ? 1 : 0;
