import { spawnSync } from "node:child_process";
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { printReport, toolIn } from "dalbo-brands/print-report";
import { type PartPorts, partRulesRun } from "#src/partRules/command.ts";
import { LIST_FILE } from "#src/partRules/list.ts";
import { PART_TABLE } from "#src/partRules/parts.contract.ts";
import { nodePortsAt } from "./nodePorts.ts";
import { lintBy } from "./oxlintBy.ts";

/** part-rules, `node packages/limits/bin/partRules.ts [<root>] [--today] [--json]` (src/partRules/). */

const OXFMT = join(import.meta.dirname, "..", "..", "..", "node_modules", ".bin", "oxfmt");

const ports: PartPorts = {
  portsAt: nodePortsAt,
  lintAt: lintBy("partRules"),
  // As the formatter has it, so a list brought down passes `format`; where that can't run, `format` says so.
  writeList: (root, text) => {
    writeFileSync(join(root, LIST_FILE), text);
    spawnSync(OXFMT, [LIST_FILE], { cwd: root, stdio: "ignore" });
  },
};

await printReport(
  { checker: "part-rules", measuredBy: [toolIn(new URL("../../../", import.meta.url), "oxlint")] },
  (argv) => partRulesRun(argv, ports, PART_TABLE),
);
