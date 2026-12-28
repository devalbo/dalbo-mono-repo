import { matchesGlob } from "node:path";
import { defaultBranded, type Inferred } from "dalbo-brands";
import { z } from "zod";
import {
  type ChangedPath,
  changedPathSchema,
  type FileText,
  folderSchema,
  type PackageFolder,
} from "./quick.contract.ts";

/** Which package's unit tests a changed file is for, and which code none is known for (slice-031g). */

/** What moon says of each file or glob, which isn't looked at: only its name is. */
const saidOfSchema = z.looseObject({}).readonly();
const taskNameSchema = defaultBranded("QuickTaskName", z.string().min(1)).schema();
const globSchema = defaultBranded("InputGlob", z.string().min(1)).schema();

/** `moon query tasks --id quick-unit`, as far as this looks: each package's, by its folder, and the files it's run again by. */
export const quickInputsSchema = z.object({
  tasks: z.record(
    folderSchema,
    z.record(
      taskNameSchema,
      z.object({
        inputFiles: z.record(changedPathSchema, saidOfSchema).default({}),
        inputGlobs: z.record(globSchema, saidOfSchema).default({}),
      }),
    ),
  ),
});
export type QuickInputs = Inferred<typeof quickInputsSchema>["tasks"];

/** The root's files, and a package's settings: inputs too, and what they'd change isn't looked at. */
const SETTINGS = /^(?!docs\/|packages\/[^/]+\/)|\/(?:moon\.yml|package\.json|[^/]*config[^/]*)$/u;

type Inputs = QuickInputs[PackageFolder][Inferred<typeof taskNameSchema>];
const reads = ({ inputFiles, inputGlobs }: Inputs, path: ChangedPath): boolean => {
  if (path in inputFiles) return true;
  const globs = Object.keys(inputGlobs);
  const not = globs.filter((glob) => glob.startsWith("!")).map((glob) => glob.slice(1));
  return (
    globs.some((glob) => !glob.startsWith("!") && matchesGlob(path, glob)) &&
    !not.some((glob) => matchesGlob(path, glob))
  );
};

/** The folder of the package the file is in, where its unit tests read it; else of the first whose do; else none. */
export const ownerIn =
  (inputs: QuickInputs) =>
  (path: ChangedPath): PackageFolder | undefined => {
    if (SETTINGS.test(path)) return undefined;
    const readers = Object.entries(inputs)
      .filter(([, tasks]) => Object.values(tasks).some((task) => reads(task, path)))
      .map(([folder]) => folderSchema.parse(folder));
    return readers.find((folder) => path.startsWith(`packages/${folder}/`)) ?? readers[0];
  };

const CODE = /^packages\/(?<folder>[^/]+)\/(?<at>(?<place>src|bin)\/.*)$/u;
/**
 * Whether no test is known for a file of code: it's in a package with no unit tests, or it's a bin that no test's text names.
 * Unit tests cover every line of `src/`, and coverage leaves bins out.
 */
export const noTestKnown = (
  path: ChangedPath,
  withUnitTests: ReadonlySet<PackageFolder>,
  tests: readonly FileText[],
): boolean => {
  const { folder, at = "", place } = CODE.exec(path)?.groups ?? {};
  if (place === undefined) return false;
  if (!withUnitTests.has(folderSchema.parse(folder))) return true;
  return place === "bin" && !tests.some((text) => text.includes(at));
};
