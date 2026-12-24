import { build } from "/Users/ajb/Projects/devalbo.com/dalbo-mono-repo/packages/limits/node_modules/vite/dist/node/index.js";
const [root, out] = process.argv.slice(2);
const p = root + "/packages/dalbo";
const t = Date.now();
await build({
  configFile: false,
  root,
  logLevel: "warn",
  cacheDir: out + "/.vite",
  ssr: { noExternal: [/^dalbo-/] },
  build: {
    ssr: true,
    outDir: out + "/dist/bin",
    emptyOutDir: true,
    target: "node26",
    minify: false,
    sourcemap: true,
    rollupOptions: {
      external: [/^@evolu\//, /^zod(\/|$)/, /^drizzle-orm(\/|$)/, /^@optique\//],
      input: {
        dalbo: p + "/bin/dalbo.ts",
        pollHook: p + "/bin/pollHook.ts",
        commitMsg: p + "/bin/commitMsg.ts",
      },
      output: { entryFileNames: "[name].js", chunkFileNames: "[name]-[hash].js", format: "esm" },
    },
  },
});
console.log("built in", Date.now() - t, "ms");
