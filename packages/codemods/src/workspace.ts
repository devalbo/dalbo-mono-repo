import { readdirSync } from "node:fs";
import { join } from "node:path";
import { Project } from "ts-morph";

/**
 * The workspace as one ts-morph project (slice-202): every package's sources, read through its own
 * tsconfig.json, so a codemod that renames something follows it into every package that imports
 * it. ts-morph bundles TypeScript 6.0's compiler, the language our 7.1 ports; it reads and
 * rewrites the source, and the repo's own `tsc` still checks it after.
 */

/** Folders a walk never enters: installs, builds, git, caches, and the checks' fixtures. */
const SKIPPED = new Set<string>([
  "node_modules",
  "dist",
  "gdist",
  ".git",
  ".turbo",
  ".check",
  "fixtures",
]);

/** Every tsconfig.json under `folder`, in the order the walk meets them. */
const tsconfigsUnder = (folder: string): readonly string[] =>
  readdirSync(folder, { withFileTypes: true }).flatMap((entry) => {
    const path = join(folder, entry.name);
    if (entry.isDirectory()) {
      return SKIPPED.has(entry.name) ? [] : tsconfigsUnder(path);
    }
    return entry.name === "tsconfig.json" ? [path] : [];
  });

/**
 * The project of every package under `root`: its compiler options from the first package's
 * tsconfig.json (every package's extend the one base), and each package's sources from its own.
 * A root with no package throws, since a codemod over nothing is a mistake.
 */
const workspaceProject = (root: string): Project => {
  const [first, ...rest] = tsconfigsUnder(root);
  if (first === undefined) {
    throw new Error(`no tsconfig.json under ${root}`);
  }
  const project = new Project({ tsConfigFilePath: first });
  for (const tsconfig of rest) {
    project.addSourceFilesFromTsConfig(tsconfig);
  }
  return project;
};

export { tsconfigsUnder, workspaceProject };
