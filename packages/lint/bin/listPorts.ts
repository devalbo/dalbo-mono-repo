import { spawnSync } from "node:child_process";
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import type { FileText, FolderPath, RepoPath } from "dalbo-limits";
import { nodePortsAt } from "dalbo-limits/node-ports";
import { LIST_FILE } from "#src/codeSmells/check.ts";
import type { SmellsPorts } from "#src/codeSmells/command.ts";
import type { LintPorts } from "#src/codeSmells/lintRatchet/command.ts";
import { LINT_LIST_FILE } from "#src/codeSmells/lintRatchet/judged.ts";
import { lintAt, lintRatchetPorts } from "./oxlintAt.ts";

/** Each list's way to the repo, git and oxlint: its own program's, and code-smells', whose `--today` lowers both (slice-023b1). */

const OXFMT = join(import.meta.dirname, "..", "..", "..", "node_modules", ".bin", "oxfmt");

/** Written as the formatter has it, so a list brought down passes `format` as it is. Where that couldn't run, `format` says so. */
const writing = (file: RepoPath) => (root: FolderPath, text: FileText) => {
  writeFileSync(join(root, file), text);
  spawnSync(OXFMT, [file], { cwd: root, stdio: "ignore" });
};

export const smellsPortsAt: SmellsPorts = {
  portsAt: nodePortsAt,
  lintAt,
  writeList: writing(LIST_FILE),
};
export const lintPortsAt: LintPorts = {
  portsAt: nodePortsAt,
  ...lintRatchetPorts,
  writeList: writing(LINT_LIST_FILE),
};
