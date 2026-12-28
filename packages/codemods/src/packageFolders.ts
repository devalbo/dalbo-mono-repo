import { dirname, join } from "node:path";
import type { Project } from "ts-morph";

/** The folder of the package holding `path`: the nearest above it with a package.json, if any. */
const packageFolderOf = (project: Project, path: string): string | undefined => {
  const files = project.getFileSystem();
  let folder = dirname(path);
  while (!files.fileExistsSync(join(folder, "package.json"))) {
    const parent = dirname(folder);
    if (parent === folder) {
      return undefined;
    }
    folder = parent;
  }
  return folder;
};

export { packageFolderOf };
