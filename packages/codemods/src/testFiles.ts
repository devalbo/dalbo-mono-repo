import type { Project, SourceFile } from "ts-morph";

/**
 * Whether `path` is test code: under a `tests/` folder, or a `.test.` or `.spec.` file. The
 * readonly rules leave test code alone (the user, 2026-11-17: "i'm ok with removing readonly check
 * from test code"), and so do the codemods that apply them. A package's `src/testing/` helpers ship
 * with it, so they're held like the rest of its `src/` (the user, the same day: "src/testing should
 * NOT be overridden!").
 */
const isTestFile = (path: string): boolean =>
  /\/tests\//u.test(path) || /\.(?:test|spec)\.tsx?$/u.test(path);

/**
 * `project`'s files under `under`, a folder read from `workingFolder`, test code included; throws
 * when there's none, since a codemod over nothing is a mistake.
 */
const filesUnder = (
  project: Project,
  workingFolder: string,
  under: string,
): readonly SourceFile[] => {
  const folder = `${workingFolder.replace(/\/$/u, "")}/${under.replaceAll(/^\.\/|\/$/gu, "")}/`;
  const files = project
    .getSourceFiles()
    .filter((source) => source.getFilePath().startsWith(folder));
  if (files.length === 0) {
    throw new Error(`no source file under ${under}`);
  }
  return files;
};

/**
 * `project`'s source files under `under`, a folder read from `workingFolder`, test code left out;
 * throws when there's none, since a codemod over nothing is a mistake.
 */
const sourcesUnder = (
  project: Project,
  workingFolder: string,
  under: string,
): readonly SourceFile[] => {
  const sources = filesUnder(project, workingFolder, under).filter(
    (source) => !isTestFile(source.getFilePath()),
  );
  if (sources.length === 0) {
    throw new Error(`no source file under ${under}`);
  }
  return sources;
};

export { filesUnder, isTestFile, sourcesUnder };
