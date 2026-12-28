import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { type ShownWords, shownWords } from "dalbo-brands";
import { fileTextSchema } from "dalbo-facts";
import type { LibrariesWrong } from "#src/workspace/shipped/builtHere.contract.ts";
import { librariesWrong, namedIn } from "#src/workspace/shipped/libraries.ts";
import { ROOT } from "./places.ts";

/** Whether dalbo names each library a build asks for, by our packages as they are (slice-045d, Design 5). */

/** What each package of ours names, by its `package.json`. */
const ourPackages = () => {
  const packages = join(ROOT, "packages");
  const texts = readdirSync(packages)
    .map((folder) => join(packages, folder, "package.json"))
    .filter((file) => existsSync(file))
    .map((file) => readFileSync(file, "utf8"));
  return namedIn(texts.map((text) => fileTextSchema.parse(text)));
};

export const wrongOf = (asked: readonly ShownWords[]): ReturnType<LibrariesWrong> =>
  librariesWrong(asked, shownWords("dalbo"), ourPackages());
