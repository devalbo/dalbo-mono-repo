import { spawnSync } from "node:child_process";
import { existsSync } from "node:fs";
import { delimiter, join } from "node:path";
import { shownWords } from "dalbo-brands";
import { fileTextSchema } from "dalbo-limits";
import { nodePortsAt } from "dalbo-limits/node-ports";
import type { ConventionPorts } from "#src/convention/conventionCommand.ts";
import { type MoonPorts, moonRunner } from "#src/convention/moonRunner.ts";

/** The real moon, a repo's own: whether it's in it, and what it says each project runs. It runs none of them. */

/** The folders moon keeps its settings in. */
const SETTINGS = [".moon", join(".config", "moon")];

const moonPorts: MoonPorts = {
  isIn: (root) => SETTINGS.some((folder) => existsSync(join(root, folder))),
  projects: (root) => {
    const { status, stdout, stderr, error } = spawnSync("moon", ["query", "projects"], {
      cwd: root,
      encoding: "utf8",
      env: {
        ...process.env,
        PATH: [join(root, "node_modules", ".bin"), process.env.PATH ?? ""].join(delimiter),
      },
      maxBuffer: Number.POSITIVE_INFINITY,
    });
    // The world outside failed: moon isn't there, or can't read its own files.
    if (error !== undefined || status !== 0)
      return {
        kind: "unanswered",
        why: shownWords(`Error: ${error?.message ?? stderr.trim()}`),
      };
    return { kind: "printed", text: fileTextSchema.parse(stdout) };
  },
};

/** What config-by-convention reads a repo by, for its own program and `lists:today`'s. */
export const conventionPortsAt: ConventionPorts = {
  portsAt: nodePortsAt,
  runners: [{ name: shownWords("moon"), runner: moonRunner(moonPorts) }],
};
