import { chmod, readFile, writeFile } from "node:fs/promises";
import { delimiter, join } from "node:path";
import { tempFolder } from "dalbo-vitest-preset";

/** A `git` first on the `PATH` that runs none, and writes down what it was asked: no test runs real git (slice-033b, R1). */
export const noGit = async () => {
  const folder = tempFolder("dalbo-no-git-");
  const log = join(folder, "asked");
  await writeFile(log, "");
  const git = join(folder, "git");
  await writeFile(git, `#!/bin/sh\necho "$*" >> "${log}"\nexit 1\n`);
  await chmod(git, 0o755);
  return {
    on: { PATH: `${folder}${delimiter}${process.env["PATH"] ?? ""}` },
    asked: async () => {
      const contents = await readFile(log, "utf8");
      return contents.split("\n").filter((line) => line !== "");
    },
  };
};
