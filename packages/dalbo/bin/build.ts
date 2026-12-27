// `pnpm dalbo:build [folder]` (slice-045b): dalbo built whole into `dist/`, or into an empty folder that's named. Never cached.
import { cpSync, existsSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { basename, join, resolve } from "node:path";
import { type ShownWords, shownWords } from "dalbo-brands";
import { type FilePath, filePathSchema, fileTextSchema } from "dalbo-facts";
import { build, type Plugin } from "vite";
import { gitCodeByHand } from "#src/adapters/git/git.ts";
import { nodeProcesses } from "#src/adapters/node.ts";
import { toolArgSchema, toolSchema } from "#src/adapters/ports.ts";
import { buildSchema } from "#src/workspace/shipped/build.contract.ts";
import { librariesWrong, namedIn } from "#src/workspace/shipped/libraries.ts";
import { builtFromOf, contentOf } from "#src/workspace/shipped/made.ts";
import { BUILD_FILE } from "#src/workspace/shipped/running.ts";
import { versionLine } from "#src/workspace/shipped/version.ts";

const PACKAGE = filePathSchema.parse(join(import.meta.dirname, ".."));
const ROOT = join(PACKAGE, "..", "..");
const LOCKFILE = "pnpm-lock.yaml";
const DIST = join(PACKAGE, "dist");
/** Each bin a person or a hook runs. */
const BINS = ["dalbo", "pollHook", "commitMsg", "scrubCheck"];

/** A library that isn't ours, by its name: it's installed beside dalbo, never built in, since Evolu's brings a native file (Design 1). */
const OUTSIDE = /^(?!dalbo-)(?:@[\w-]+\/)?[\w-]+(?:\/|$)/u;

/** Nothing is built, and `why` is what whoever builds has to put right. */
const refuse: (why: ShownWords) => never = (why) => {
  throw new Error(why);
};

/** Where it's built: `dist/`, emptied first; any other folder has to be empty, since what's there may be anyone's. */
const emptied = (): FilePath => {
  const out = filePathSchema.parse(resolve(process.argv[2] ?? DIST));
  if (out === DIST) rmSync(DIST, { recursive: true, force: true });
  else if (existsSync(out) && readdirSync(out).length > 0)
    refuse(shownWords(`dalbo: ${out} isn't empty: name a folder that is, or none for dist/`));
  return out;
};

/** The lockfile's own changes: it says which libraries a build is for, and none of dalbo's folders holds it. */
const lockfileCommitted = async (): Promise<boolean> => {
  const args = ["status", "--porcelain", "--", `:(top)${LOCKFILE}`];
  const ran = await nodeProcesses.run(
    toolSchema.parse("git"),
    args.map((arg) => toolArgSchema.parse(arg)),
    PACKAGE,
  );
  if (ran.code !== 0) refuse(shownWords(`git ${args.join(" ")} failed: ${ran.stderr}`));
  return ran.stdout === "";
};

/** Nothing asked of git here has words to print. */
const silent = (): void => {};
const code = gitCodeByHand(nodeProcesses, silent, (_style, words) => words);
const out = emptied();
const from = builtFromOf(await code.landed(PACKAGE), await lockfileCommitted());
if (from === null)
  refuse(shownWords("dalbo: a build says which commit it's from: build it in a git checkout"));
const commit = await code.head(PACKAGE);

// Each file's path is in what's built, as seen from here, so it's always the repo's root (Design 5).
process.chdir(ROOT);
const app = join(out, "app", "bin");

/** Every library what's built asks for as it's run, by the bundler's own list: what isn't one of its own files. */
const askedFor = new Set<ShownWords>();
const asking: Plugin = {
  name: "dalbo-asked-for",
  generateBundle: (_options, bundle) => {
    const chunks = Object.values(bundle).filter((each) => each.type === "chunk");
    const own = new Set(chunks.map(({ fileName }) => fileName));
    const asked = chunks.flatMap(({ imports, dynamicImports }) => [...imports, ...dynamicImports]);
    for (const each of asked.filter((name) => !own.has(name))) askedFor.add(shownWords(each));
  },
};
await build({
  configFile: false,
  plugins: [asking],
  root: ROOT,
  logLevel: "warn",
  define: { DALBO_BUILT: "true" },
  ssr: { noExternal: [/^dalbo-/u] },
  build: {
    ssr: true,
    outDir: app,
    emptyOutDir: true,
    target: "node26",
    minify: false,
    rolldownOptions: {
      external: OUTSIDE,
      input: Object.fromEntries(BINS.map((bin) => [bin, join(PACKAGE, "bin", `${bin}.ts`)])),
      output: { entryFileNames: "[name].mjs", chunkFileNames: "[name]-[hash].mjs", format: "esm" },
    },
  },
});
/** What each package of ours names, by its `package.json`. */
const ourPackages = () =>
  namedIn(
    readdirSync(join(ROOT, "packages"))
      .map((folder) => join(ROOT, "packages", folder, "package.json"))
      .filter((file) => existsSync(file))
      .map((file) => fileTextSchema.parse(readFileSync(file, "utf8"))),
  );
const wrong = librariesWrong([...askedFor], shownWords("dalbo"), ourPackages());
if (wrong !== null)
  refuse(
    shownWords(
      `dalbo: not built: ${wrong.because === "library-not-named" ? "it asks for libraries packages/dalbo/package.json doesn't name" : "packages/dalbo/package.json names libraries at another version than they're tested with"}: ${wrong.libraries.join("; ")}`,
    ),
  );

/** A folder copied but for its hidden files, as Finder's `.DS_Store`: dalbo reads none, and git may not have them. */
const copied = (source: FilePath, to: FilePath): void => {
  cpSync(source, to, { recursive: true, filter: (file) => !basename(file).startsWith(".") });
};
// What dalbo reads as it runs, each where the source has it, from two folders up of its own code.
for (const part of ["defaults", "schemas", "skills"])
  copied(filePathSchema.parse(join(PACKAGE, part)), filePathSchema.parse(join(out, part)));
copied(
  filePathSchema.parse(join(ROOT, "packages", "store-sqlite", "src", "migrations")),
  filePathSchema.parse(join(app, "migrations")),
);

// Every file there is, a hidden one too: what's hashed is what's run.
const files = readdirSync(out, { recursive: true, withFileTypes: true })
  .filter((entry) => entry.isFile())
  .map((entry) => join(entry.parentPath, entry.name))
  .map((file) => ({
    path: filePathSchema.parse(file.slice(out.length + 1)),
    bytes: new Uint8Array(readFileSync(file)),
  }));
const made = buildSchema.parse({
  builtAt: new Date().toISOString(),
  commit,
  from,
  content: await contentOf(files, new Uint8Array(readFileSync(join(ROOT, LOCKFILE)))),
  files: files.length,
});
// Last, so a build that stopped half way says it can't tell which it is.
writeFileSync(join(out, BUILD_FILE), `${JSON.stringify(made, null, 2)}\n`);
process.stdout.write(`${versionLine({ kind: "built", build: made })}\n${out}\n`);
