import type { Project, SourceFile } from "ts-morph";

/** Files with syntax that can't be read. */
export const unreadableIn = (project: Project): readonly SourceFile[] => {
  const program = project.getProgram();
  return project
    .getSourceFiles()
    .filter((file) => program.getSyntacticDiagnostics(file).length > 0);
};
