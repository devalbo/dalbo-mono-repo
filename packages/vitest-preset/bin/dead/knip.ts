import { execFile } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { z } from "zod";
import type { deadCodeOf, KnipJson } from "#src/daily/deadCode/deadCode.ts";
import { withoutTests } from "#src/daily/deadCode/withoutTests.ts";

/** knip's two runs over a repo, for `pnpm dead-code` (slice-023c): of everything, and with no test counted as a use. */

type Path = ReturnType<typeof join>;
const KNIP = join("node_modules", "knip");
/** Its report on this repo is some 60 kB. */
const MOST_BYTES = 64 * 1024 * 1024;

const jsonSchema = z.json();
const readJson = (path: Path): KnipJson => jsonSchema.parse(JSON.parse(readFileSync(path, "utf8")));

/** What an entry file exports counts as used unless this is given: a package's `index.ts` would hide what nobody takes from it. */
const EVERYTHING: readonly Path[] = ["--include-entry-exports"];

const reported = async (root: Path, by: readonly Path[]): Promise<KnipJson> => {
  // With this it exits 0 whatever it finds, and still 2 where it can't run.
  const args = ["--reporter", "json", "--no-exit-code", ...by];
  const printed = await new Promise<Parameters<typeof JSON.parse>[0]>((done, reject) => {
    const settings = { cwd: root, maxBuffer: MOST_BYTES };
    execFile(join(root, "node_modules", ".bin", "knip"), args, settings, (error, stdout) => {
      if (error === null) done(stdout);
      else reject(new Error(error.message, { cause: error }));
    });
  });
  return jsonSchema.parse(JSON.parse(printed));
};

/** What only a test uses: this repo's settings with no test in them, in a folder of their own while knip reads them. */
const reportedWithoutTests = async (root: Path): Promise<KnipJson> => {
  const folder = mkdtempSync(join(tmpdir(), "dalbo-dead-code-"));
  try {
    const settings = join(folder, "knip.json");
    const text = readFileSync(join(root, "knip.jsonc"), "utf8");
    writeFileSync(settings, withoutTests(text));
    return await reported(root, ["--config", settings]);
  } finally {
    rmSync(folder, { recursive: true });
  }
};

/** Both at once, and which knip it was. */
export const knipIn = async (root: Path): Promise<Parameters<typeof deadCodeOf>[0]> => {
  const [everything, production] = await Promise.all([
    reported(root, EVERYTHING),
    reportedWithoutTests(root),
  ]);
  return { knipPackage: readJson(join(root, KNIP, "package.json")), everything, production };
};
