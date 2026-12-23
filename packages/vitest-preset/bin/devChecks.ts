import { spawnSync } from "node:child_process";
import { globSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { placesIn } from "../src/daily/devCheckFiles.ts";

/**
 * `pnpm dev-checks:write`: writes dev-checks.json at the root, where each check runs by moon's files (slice-038a, Design 8).
 * Its diff is what a reviewer reads: a package gone from a check is asked about.
 */

const ROOT = join(import.meta.dirname, "..", "..", "..");
const FILE = "dev-checks.json";

const files = globSync(["moon.yml", ".moon/tasks/*.yml", "packages/*/moon.yml"], { cwd: ROOT });
const places = placesIn(
  Object.fromEntries(files.map((file) => [file, readFileSync(join(ROOT, file), "utf8")])),
);
writeFileSync(join(ROOT, FILE), JSON.stringify(places));
const { status } = spawnSync(join(ROOT, "node_modules", ".bin", "oxfmt"), [FILE], {
  cwd: ROOT,
  stdio: "inherit",
});
// Null where it couldn't be started.
process.exitCode = status ?? 1;
