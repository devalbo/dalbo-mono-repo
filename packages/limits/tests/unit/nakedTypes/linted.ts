import { spawnSync } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { tempFolder } from "dalbo-vitest-preset";
import { heldFileSchema, lintOutputSchema } from "../../../src/nakedTypes/naked.contract.ts";
import { nakedIn } from "../../../src/nakedTypes/found.ts";
import type { FakeFiles } from "#tests/helpers/fakePorts.ts";

/** Files given to the real lint, by the check's own config, for NAKED-01 and 04 (slice-038). */

const PACKAGE = join(import.meta.dirname, "..", "..", "..");
const CONFIG = join(PACKAGE, "src", "nakedTypes", "oxlint.json");
const OXLINT = join(PACKAGE, "..", "..", "node_modules", ".bin", "oxlint");

/** What the lint prints of `files`, each written under a folder of its own. */
export const linted = (files: FakeFiles): ReturnType<typeof nakedIn> => {
  const root = tempFolder("dalbo-naked-");
  for (const [file, text] of Object.entries(files)) {
    mkdirSync(dirname(join(root, file)), { recursive: true });
    writeFileSync(join(root, file), text);
  }
  const args = ["-c", CONFIG, "--format", "json", ...Object.keys(files)];
  const { stdout } = spawnSync(OXLINT, args, { cwd: root, encoding: "utf8" });
  const held = Object.entries(files).map(([file, text]) => heldFileSchema.parse({ file, text }));
  return nakedIn(lintOutputSchema.parse(stdout), held);
};
