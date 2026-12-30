import { printReport, toolIn } from "dalbo-brands/print-report";
import { startsGitRun } from "#src/startsGit/command.ts";
import { nodePortsAt } from "./nodePorts.ts";
import { lintBy } from "./oxlintBy.ts";
import { readAt } from "./versions.ts";

/** starts-git, `node packages/limits/bin/startsGit.ts [<root>] [--json]` (src/startsGit/). */

await printReport(
  {
    checker: "starts-git",
    measuredBy: [toolIn(new URL("../../../", import.meta.url), "oxlint")],
    readAt,
  },
  (argv) => startsGitRun(argv, nodePortsAt, lintBy("startsGit")),
);
