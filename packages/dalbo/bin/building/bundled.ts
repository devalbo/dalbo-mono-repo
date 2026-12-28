import { join } from "node:path";
import { type ShownWords, shownWords } from "dalbo-brands";
import type { FilePath } from "dalbo-facts";
import { build, type InlineConfig, type Plugin } from "vite";
import { BINS, PACKAGE, ROOT } from "./places.ts";

/** dalbo's own code, built into one folder (slice-045b), and what it asks for from outside. */

/** A library that isn't ours, by its name: it's installed beside dalbo, never built in, since Evolu's brings a native file (Design 1). */
const OUTSIDE = /^(?!dalbo-)(?:@[\w-]+\/)?[\w-]+(?:\/|$)/u;

/** Gives `put` every library what's built asks for as it's run, by the bundler's own list: what isn't one of its own files. */
const asking = (put: (library: ShownWords) => void): Plugin => ({
  name: "dalbo-asked-for",
  generateBundle: (_options, bundle) => {
    const chunks = Object.values(bundle).filter((each) => each.type === "chunk");
    const own = new Set(chunks.map(({ fileName }) => fileName));
    const asked = chunks.flatMap(({ imports, dynamicImports }) => [...imports, ...dynamicImports]);
    for (const each of asked.filter((name) => !own.has(name))) put(shownWords(each));
  },
});

const optionsOf = (app: FilePath, plugin: Plugin): InlineConfig => ({
  configFile: false,
  plugins: [plugin],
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

/** Every bin built into `app`, and the libraries asked for. */
export const bundled = async (app: FilePath): Promise<readonly ShownWords[]> => {
  // Each file's path is in what's built, as seen from here, so it's always the repo's root (Design 5).
  process.chdir(ROOT);
  const askedFor = new Set<ShownWords>();
  const asked = asking((library) => {
    askedFor.add(library);
  });
  await build(optionsOf(app, asked));
  return [...askedFor];
};
