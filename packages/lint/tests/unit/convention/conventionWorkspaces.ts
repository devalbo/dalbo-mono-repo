// Copied from bfg-mono-repo, tooling/scripts/tests/packages/conventionWorkspaces.ts, at 7ce6e0de020e62c8178cee8010aaeb97934e9b3f.
import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

/**
 * The workspaces conventionCommand.test.ts runs config-by-convention over: typescript-config's
 * presets, the root's lint and approved list, and packages keeping or breaking each convention.
 */

/** A file's path in the workspace, from its root. */
type RelativePath = Parameters<typeof join>[0];

/** A file's text, as it's written. */
type FileText = Parameters<typeof writeFileSync>[1];

/** A workspace in a fresh folder holding `files` (path → text). */
const workspaceWith = (files: Readonly<Record<RelativePath, FileText>>): RelativePath => {
  const root = mkdtempSync(join(tmpdir(), "bfg-conventions-"));
  for (const [path, text] of Object.entries(files)) {
    mkdirSync(join(root, path, ".."), { recursive: true });
    writeFileSync(join(root, path), text);
  }
  return root;
};

const BASE = "@brute-force-games/typescript-config/tsconfig.base.json";
const BROWSER = "@brute-force-games/typescript-config/tsconfig.browser.json";
const BUILD = "@brute-force-games/typescript-config/tsconfig.build.json";

/** The scripts every package runs, as the convention runs them. */
const EVERY = {
  typecheck: "tsc -p . --noEmit",
  lint: "oxlint --type-aware .",
  "layer-rule": 'pnpm -w exec node tooling/scripts/bin/layers.ts "$PWD"',
  "no-old-repo-paths": String.raw`! git grep -nE '\.\./(bfg-core|bfg-games|bfg-starter)' -- .`,
  "doc-links": String.raw`pnpm -w exec linkinator "$PWD/README.md" --markdown --recurse --check-fragments --skip '^https?://(?!127\.0\.0\.1:)'`,
};

/** The scripts a published package runs besides, as the convention runs them. */
const PUBLISHED = {
  build: "tsc -p tsconfig.build.json",
  "exports-resolve": 'pnpm -w exec node tooling/scripts/bin/exports.ts "$PWD"',
  pack: "rm -rf .check/pack && mkdir -p .check/pack && pnpm pack --pack-destination .check/pack --json > .check/pack/pack.json",
  "tarball-contents":
    'pnpm -w exec node tooling/scripts/bin/tarball.ts "$PWD/.check/pack/pack.json" "$PWD"',
  "package-lint": 'pnpm -w exec publint run "$PWD"/.check/pack/*.tgz --strict',
  "types-resolve":
    'pnpm -w exec attw "$PWD"/.check/pack/*.tgz --profile esm-only --format ascii --config-path "$PWD/.attw.json"',
  "consumer-installs": 'pnpm -w exec node tooling/scripts/bin/consumer.ts install "$PWD"',
  "consumer-tree": 'pnpm -w exec node tooling/scripts/bin/consumer.ts tree "$PWD"',
  "consumer-imports": 'pnpm -w exec node tooling/scripts/bin/consumer.ts imports "$PWD"',
  "consumer-types": 'pnpm -w exec node tooling/scripts/bin/consumer.ts types "$PWD"',
};

/** A package.json's scripts, by name. */
type Scripts = Readonly<Record<RelativePath, RelativePath>>;

/** As much of a package.json as the check reads. */
interface Manifest {
  readonly private?: boolean;
  readonly scripts?: Scripts;
}

/** As much of a tsconfig as the check reads. */
interface Tsconfig {
  readonly extends?: RelativePath | readonly RelativePath[];
  readonly compilerOptions?: Readonly<
    Record<RelativePath, boolean | RelativePath | readonly RelativePath[]>
  >;
}

/** A workspace's files, each its path from the root and its text. */
type Files = Readonly<Record<RelativePath, FileText>>;

/** A package at `folder`: its package.json and tsconfig.json. */
const packageAt = (folder: RelativePath, manifest: Manifest, tsconfig: Tsconfig): Files => ({
  [`${folder}/package.json`]: JSON.stringify({
    name: `@t/${folder.split("/").at(-1) ?? ""}`,
    ...manifest,
  }),
  [`${folder}/tsconfig.json`]: JSON.stringify(tsconfig),
});

/** `files` without those set to none: a case's files the workspace doesn't have. */
const keptOf = (files: Readonly<Record<RelativePath, FileText | undefined>>): Files =>
  Object.fromEntries(
    Object.entries(files).flatMap(([path, text]): readonly [RelativePath, FileText][] =>
      text === undefined ? [] : [[path, text]],
    ),
  );

/** typescript-config's presets, the root's lint, and an empty approved list. */
const ROOT = {
  "pnpm-workspace.yaml": "packages:\n  - p/*\n  - p/fixtures/*\n  - p/screens/*\n  - sites/*\n",
  "packages/config/typescript-config/tsconfig.base.json": JSON.stringify({
    compilerOptions: { target: "ES2025", lib: ["ES2025"], strict: true },
  }),
  "packages/config/typescript-config/tsconfig.browser.json": JSON.stringify({
    extends: "./tsconfig.base.json",
    compilerOptions: { lib: ["ES2025", "DOM"] },
  }),
  "oxlint.config.ts":
    'export default { overrides: [{ files: ["p/screens/src/react/**", "p/screens/nested/src/**", "sites/site/**", "fixtures/x/**"], rules: { "eslint/func-style": "off" } }, { files: ["**"], rules: {} }] };\n',
  "tooling/config-conventions.approved.json": JSON.stringify({ approved: [] }),
};

/**
 * A workspace keeping every convention: a plain package, a published one, React in a browser one
 * and a site.
 */
const CONVENTIONAL = {
  ...ROOT,
  ...packageAt(
    "p/plain",
    { private: true, scripts: { ...EVERY, dev: "astro dev" } },
    { extends: BASE },
  ),
  ...packageAt("p/published", { scripts: { ...EVERY, ...PUBLISHED } }, { extends: BASE }),
  "p/published/tsconfig.build.json": JSON.stringify({ extends: ["./tsconfig.json", BUILD] }),
  ...packageAt(
    "p/screens",
    { private: true, scripts: EVERY },
    { extends: BROWSER, compilerOptions: { allowArbitraryExtensions: true } },
  ),
  ...packageAt("p/screens/nested", { private: true, scripts: EVERY }, { extends: BROWSER }),
  ...packageAt(
    "sites/site",
    { private: true, scripts: EVERY },
    { extends: "@brute-force-games/site-setup/tsconfig.json" },
  ),
  ...packageAt("p/fixtures/inner", { private: true }, { extends: "elsewhere" }),
};

/** A workspace breaking each convention, with one approved row of each kind and one stale. */
const BROKEN = {
  ...CONVENTIONAL,
  ...packageAt(
    "p/plain",
    { private: true, scripts: { ...EVERY, typecheck: "tsc --noEmit" } },
    {
      extends: BASE,
      compilerOptions: { strict: false, noImplicitAny: false, lib: ["ES2025", "DOM"] },
    },
  ),
  "p/published/tsconfig.build.json": JSON.stringify({
    extends: ["./tsconfig.json", "./elsewhere.json"],
  }),
  ...packageAt(
    "p/published",
    { scripts: { ...EVERY, ...PUBLISHED, pack: "pnpm pack", build: "vite build" } },
    { extends: BASE },
  ),
  ...packageAt("p/screens", { private: true, scripts: EVERY }, { extends: BASE }),
  "tooling/config-conventions.approved.json": JSON.stringify({
    approved: [
      {
        kind: "compiler-option",
        package: "@t/plain",
        option: "lib",
        why: "a test's",
        approvedBy: "a test",
      },
      {
        kind: "script",
        package: "@t/published",
        script: "build",
        command: "vite build",
        why: "a test's",
        approvedBy: "a test",
      },
      {
        kind: "script",
        package: "@t/gone",
        script: "lint",
        command: "oxlint .",
        why: "a test's",
        approvedBy: "a test",
      },
      {
        kind: "compiler-option",
        package: "@t/gone",
        option: "target",
        why: "a test's",
        approvedBy: "a test",
      },
    ],
  }),
};

export type { FileText, RelativePath };
export { BASE, BROKEN, CONVENTIONAL, EVERY, keptOf, packageAt, PUBLISHED, workspaceWith };
