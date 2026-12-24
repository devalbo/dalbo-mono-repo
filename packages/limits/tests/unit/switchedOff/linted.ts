import { spawnSync } from "node:child_process";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { tempFolder } from "dalbo-vitest-preset";
import { z } from "zod";

/**
 * The real lint for OFF-05 (slice-040), by the words moon gives it and by the repo's own config, in a small repo of its
 * own laid out as ours is: the config at its root, the lint run from inside a package. By cl-vk7, who doesn't build it.
 */

const ROOT = join(import.meta.dirname, "..", "..", "..", "..", "..");
const OXLINT = join(ROOT, "node_modules", ".bin", "oxlint");

/** The words of moon's `lint` task, as `.moon/tasks/checks.yml` has them. */
const lintWords = () => {
  const text = readFileSync(join(ROOT, ".moon", "tasks", "checks.yml"), "utf8");
  const words = /^ {2}lint:\n {4}command: "oxlint"\n {4}args: \[(?<words>[^\]]*)\]/mu.exec(text);
  return [...(words?.groups?.["words"] ?? "").matchAll(/"(?<word>[^"]*)"/gu)].map(
    ({ groups }) => groups?.["word"] ?? "",
  );
};

/** Lints a package with `files`, each by its path in it, one rule of the repo's config, `no-debugger`, at `level`. */
export const linted = (files: object, level: "off" | "warn" | "error" = "error") => {
  const root = tempFolder("dalbo-linted-");
  const inPackage = join(root, "packages", "a");
  const written = {
    "tsconfig.json": '{ "include": ["**/*.ts"] }\n',
    ...z.record(z.string(), z.string()).parse(files),
  };
  for (const [file, text] of Object.entries(written)) {
    mkdirSync(dirname(join(inPackage, file)), { recursive: true });
    writeFileSync(join(inPackage, file), text);
  }
  writeFileSync(
    join(root, "oxlint.config.ts"),
    `import config from ${JSON.stringify(join(ROOT, "oxlint.config.ts"))};
export default { ...config, rules: { ...config.rules, "no-debugger": "${level}" } };
`,
  );
  const { status, stdout, stderr } = spawnSync(OXLINT, lintWords(), {
    cwd: inPackage,
    encoding: "utf8",
  });
  return { status, said: `${stdout}${stderr}` };
};
