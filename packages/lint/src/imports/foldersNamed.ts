import { posix } from "node:path";
import { defaultBranded, shownWords } from "dalbo-brands";
import type { FilePath } from "dalbo-facts";
import { type Ports, readJson, repoPathSchema } from "dalbo-limits";
import { z } from "zod";
import type { ConventionFinding } from "#src/convention/conventionFindings.ts";
import type { Conventions } from "#src/convention/conventions.contract.ts";

/** Each package names its folders alike in its `imports`: every one it has of those its repo names, and nothing else (slice-051, Design 2). */

/** A package.json's `imports`, a line each: the name, and what it goes to. */
const manifestSchema = z.looseObject({
  imports: z
    .record(defaultBranded("NameInImports", z.string()).schema(), z.json())
    .default({})
    .transform((each) =>
      Object.entries(each).map(([name, to]) => shownWords(`"${name}": ${JSON.stringify(to)}`)),
    ),
});

interface PackageAt {
  readonly folder: FilePath;
  readonly paths: readonly FilePath[];
  readonly readText: Ports["readText"];
}

const wrongIn = (
  { folder, paths, readText }: PackageAt,
  named: Conventions["namedFolders"],
): readonly ConventionFinding["words"][] => {
  const file = repoPathSchema.parse(posix.join(folder, "package.json"));
  const read = readJson(readText, file, manifestSchema);
  if (read.kind === "unusable" && readText(file) !== null) return [shownWords(`✗ ${read.why}`)];
  const has = read.kind === "unusable" ? [] : read.value.imports;
  const wants = named
    .filter((each) => paths.some((path) => path.startsWith(posix.join(folder, each, "/"))))
    .map((each) => shownWords(`"#${each}/*.ts": "./${each}/*.ts"`));
  return [
    ...wants
      .filter((each) => !has.includes(each))
      .map((each) => shownWords(`✗ ${file}: its "imports" has no ${each}`)),
    ...has
      .filter((each) => !wants.includes(each))
      .map((each) =>
        shownWords(`✗ ${file}: its "imports" has ${each}, and no such folder is named here`),
      ),
  ];
};

/** Nothing's asked where the repo names no folder. */
export const foldersNamed = (
  { namedFolders }: Conventions,
  folders: readonly FilePath[],
  { paths, readText }: Omit<PackageAt, "folder">,
): readonly ConventionFinding[] =>
  namedFolders.length === 0
    ? []
    : folders.flatMap((folder) =>
        wrongIn({ folder, paths, readText }, namedFolders).map((words) => ({
          kind: "names",
          folder,
          words,
        })),
      );
