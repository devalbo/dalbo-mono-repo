import { cp, mkdir, readdir, symlink } from "node:fs/promises";
import { join } from "node:path";
import { type FilePath, filePathSchema } from "dalbo-facts";
import { freshFolder } from "#tests/helpers/realDalbo.ts";

/** A copy of the package for a test to damage or edit, its `node_modules` a folder of its own with links in it. */

const PACKAGE = join(import.meta.dirname, "..", "..", "..");

/** What a test has of its copy. */
export interface Copy {
  readonly bin: FilePath;
  readonly cache: FilePath;
  readonly src: FilePath;
}

export const copyOfDalbo = async (): Promise<Copy> => {
  const at = await freshFolder();
  for (const part of ["bin", "src", "schemas", "defaults", "package.json"])
    await cp(join(PACKAGE, part), join(at, part), { recursive: true });
  await mkdir(join(at, "node_modules"));
  const names = await readdir(join(PACKAGE, "node_modules"));
  for (const name of names)
    if (!name.startsWith("."))
      await symlink(join(PACKAGE, "node_modules", name), join(at, "node_modules", name));
  return {
    bin: filePathSchema.parse(join(at, "bin", "dalbo.ts")),
    cache: filePathSchema.parse(join(at, "node_modules", ".cache", "dalbo")),
    src: filePathSchema.parse(join(at, "src")),
  };
};
