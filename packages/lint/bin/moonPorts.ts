import { spawnSync } from "node:child_process";
import { existsSync } from "node:fs";
import { delimiter, join } from "node:path";
import { fileTextSchema } from "dalbo-limits";
import type { MoonPorts } from "#src/convention/moonRunner.ts";

/** The real moon, a repo's own: whether it's in it, and what it says each project runs. It runs none of them. */

/** The folders moon keeps its settings in. */
const SETTINGS = [".moon", join(".config", "moon")];

export const moonPorts: MoonPorts = {
  isIn: (root) => SETTINGS.some((folder) => existsSync(join(root, folder))),
  projects: (root) => {
    const { status, stdout, stderr, error } = spawnSync("moon", ["query", "projects"], {
      cwd: root,
      encoding: "utf8",
      env: {
        ...process.env,
        PATH: [join(root, "node_modules", ".bin"), process.env["PATH"] ?? ""].join(delimiter),
      },
      maxBuffer: Number.POSITIVE_INFINITY,
    });
    // The world outside failed: moon isn't there, or can't read its own files.
    if (error !== undefined || status !== 0)
      throw new Error(error?.message ?? stderr.trim(), { cause: error });
    return fileTextSchema.parse(stdout);
  },
};
