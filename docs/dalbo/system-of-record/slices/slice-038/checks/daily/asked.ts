import { globSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { z } from "zod";
import {
  checkedPackageSchema,
  type DevCheckProblem,
} from "../../../src/daily/devCheck.contract.ts";
import { devCheckNamesIn } from "../../../src/daily/devCheckFiles.ts";
import { devCheckProblems } from "../../../src/daily/devCheckProblems.ts";

/**
 * This repo's own scripts, moon files and `dev-checks.json`, as text by path, for a case to change one of them
 * (slice-038a). What reads them and what judges them are asked together, since a rename is seen only by both.
 */

const ROOT = join(import.meta.dirname, "..", "..", "..", "..", "..");
export type Files = Readonly<Record<string, string>>;

export const OURS: Files = Object.fromEntries(
  globSync(
    ["package.json", "dev-checks.json", "moon.yml", ".moon/tasks/*.yml", "packages/*/moon.yml"],
    { cwd: ROOT },
  ).map((file) => [file, readFileSync(join(ROOT, file), "utf8")]),
);

/** Our files with every `from` in one of them made `to`; a change that changes nothing is a fault of the case. */
export const changed = (file: string, from: string, to: string, files: Files = OURS): Files => {
  const text = files[file];
  if (text?.includes(from) !== true) throw new Error(`${file} hasn't "${from}"`);
  return { ...files, [file]: text.replaceAll(from, to) };
};

const packageSchema = z.object({ scripts: z.record(z.string(), z.string()) });

/** One of the root's scripts written anew. */
export const scripted = (
  name: string,
  text: (was: string) => string,
  files: Files = OURS,
): Files => {
  const { scripts } = packageSchema.parse(JSON.parse(files["package.json"] ?? ""));
  const written = { scripts: { ...scripts, [name]: text(scripts[name] ?? "") } };
  return { ...files, "package.json": JSON.stringify(written) };
};

const PACKAGES = /^(?:packages\/(?<name>[^/]+)\/)?moon\.yml$/u;

/** The files as what reads them takes them: moon's shared ones apart from each package's. */
const grouped = (files: Files): Parameters<typeof devCheckNamesIn>[0] => ({
  packageJson: files["package.json"] ?? "",
  kept: files["dev-checks.json"] ?? "",
  shared: Object.entries(files).flatMap(([file, text]) =>
    file.startsWith(".moon/tasks/") ? [text] : [],
  ),
  own: new Map(
    Object.entries(files).flatMap(([file, text]) => {
      const own = PACKAGES.exec(file);
      return own === null
        ? []
        : [[checkedPackageSchema.parse(own.groups?.["name"] ?? "root"), text] as const];
    }),
  ),
});

export const problemsIn = (files: Files): readonly DevCheckProblem[] =>
  devCheckProblems(devCheckNamesIn(grouped(files)));

/** Each problem in a line, in order of its words, so a case says all there are and nothing of their order. */
export const saidOf = (files: Files): readonly string[] =>
  problemsIn(files)
    .map(({ is, ...rest }) => [is, ...Object.values(rest).map(String)].join(" "))
    .toSorted();
