import { freeText, type ShownWords, shownWords } from "dalbo-brands";
import type { FileText } from "dalbo-facts";
import { z } from "zod";
import type { LibrariesWrong, Named } from "#src/workspace/shipped/builtHere.contract.ts";

/** The outside libraries a build asks for as it's run, and whether dalbo's own `package.json` names each (slice-045d, Design 5). */

const packageNameSchema = freeText("a package's name, ours or anyone's");
/** What a `package.json` says of its name and what it needs when it's run; its `devDependencies` go with nobody's install. */
const manifestSchema = z.object({
  name: packageNameSchema.transform((name) => shownWords(name)),
  dependencies: z
    .record(
      packageNameSchema,
      freeText("a version, a range or a link, as npm takes it").transform((version) =>
        shownWords(version),
      ),
    )
    .default({}),
});

/** How a package of ours names another of ours: built in, so it's never asked for. */
const OURS = "workspace:";

/** What each of our packages names, by the text of its `package.json`. */
export const namedIn = (manifests: readonly FileText[]): Named =>
  new Map(
    manifests.map((text) => {
      const { name, dependencies } = manifestSchema.parse(JSON.parse(text));
      const each = Object.entries(dependencies);
      return [name, new Map(each.map(([library, version]) => [shownWords(library), version]))];
    }),
  );

/** The packages of ours a build has in it: dalbo, and each that one of them names. */
const builtIn = (dalbos: ShownWords, named: Named): ReadonlySet<ShownWords> => {
  const found = new Set([dalbos]);
  // A set is walked with what's put in as it goes, so each package's own are looked at once.
  for (const each of found) {
    for (const [name, version] of named.get(each) ?? [])
      if (version.startsWith(OURS)) found.add(name);
  }
  return found;
};

/** A library's own name, of a path within one too; none for what Node brings itself. */
const libraryOf = (asked: ShownWords): readonly ShownWords[] => {
  if (asked.startsWith("node:")) return [];
  const parts = asked.split("/");
  return [shownWords(parts.slice(0, asked.startsWith("@") ? 2 : 1).join("/"))];
};

/** A library another package of ours in the build has at another version than dalbo, said with both; none where they agree. */
const differing = (
  library: ShownWords,
  dalbos: ShownWords,
  named: Named,
): readonly ShownWords[] => {
  const version = named.get(dalbos)?.get(library);
  return [...builtIn(dalbos, named)].flatMap((ours) => {
    const its = named.get(ours)?.get(library);
    if (its === undefined || its === version) return [];
    return [shownWords(`${library}: ${dalbos} names ${version}, and ${ours} ${its}`)];
  });
};

/** What's wrong with the libraries `asked` for: those dalbo doesn't name, or else those it names at another version than the package of ours that has it. */
export const librariesWrong: LibrariesWrong = (asked, dalbos, named) => {
  const libraries = [...new Set(asked.flatMap((each) => libraryOf(each)))].toSorted();
  const missing = libraries.filter((library) => named.get(dalbos)?.has(library) !== true);
  if (missing.length > 0) return { because: "library-not-named", libraries: missing };
  const differ = libraries.flatMap((library) => differing(library, dalbos, named));
  return differ.length > 0 ? { because: "library-differs", libraries: differ } : null;
};
