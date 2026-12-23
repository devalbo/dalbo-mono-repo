import { spawnSync } from "node:child_process";
import { globSync, readFileSync, writeFileSync } from "node:fs";
import { basename, dirname, join } from "node:path";
import { checkedPackageSchema } from "../src/daily/devCheck.contract.ts";
import { placesIn } from "../src/daily/devCheckFiles.ts";

/**
 * Writes dev-checks.json at the root, where each check runs by moon's files (slice-038a, Design 8):
 * `node packages/vitest-preset/bin/devChecks.ts`. Its diff is what a reviewer reads: a package gone from a check is asked about.
 */

const ROOT = join(import.meta.dirname, "..", "..", "..");
const FILE = "dev-checks.json";
const textOf = (file: Parameters<typeof basename>[0]) => readFileSync(join(ROOT, file), "utf8");

const places = placesIn({
  shared: globSync(".moon/tasks/*.yml", { cwd: ROOT }).map((file) => textOf(file)),
  own: new Map([
    [checkedPackageSchema.parse("root"), textOf("moon.yml")],
    ...globSync("packages/*/moon.yml", { cwd: ROOT }).map(
      (file) => [checkedPackageSchema.parse(basename(dirname(file))), textOf(file)] as const,
    ),
  ]),
});
writeFileSync(join(ROOT, FILE), JSON.stringify(places));
const { status } = spawnSync(join(ROOT, "node_modules", ".bin", "oxfmt"), [FILE], {
  cwd: ROOT,
  stdio: "inherit",
});
// Null where it couldn't be started.
process.exitCode = status ?? 1;
