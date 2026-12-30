import { type Inferred, shownWords, type ShownWords } from "dalbo-brands";
import { type CodemodRefused, codemodRefusedSchema } from "#src/codemod.contract.ts";
import { type MovingRefused, movingRefusedSchema } from "#src/moving.contract.ts";
import { refusalSaid } from "#src/cli/said.ts";
import { timesOf, under } from "#src/cli/words.ts";
import type { Text } from "#src/sweeps/code.ts";
import { MOVE_USAGE, RENAME_USAGE } from "./asked.ts";

/** Why nothing was moved or renamed, in words, with everything that's in the way (slice-064b). */

type OwnRefused = Inferred<typeof movingRefusedSchema>;
type Of<Why extends OwnRefused["refused"]> = Extract<OwnRefused, { readonly refused: Why }>;
type Places = Of<"name-taken">["places"];

const placesSaid = (places: Places): readonly ShownWords[] =>
  places.map(({ file, line }) => shownWords(`  ${file}:${line}`));

const WHY_NOT: Readonly<Record<Of<"cant-be-given">["places"][number]["why"], Text>> = {
  "taken-whole": "taken whole, by * as or import()",
  "by-default": "a default",
  "for-its-effect": "imported for its effect alone",
  "in-tests-or-bin": "from tests/ or bin/, which nothing outside may import",
};

const reachesBack = ({ imports }: Of<"reaches-back">): readonly ShownWords[] => {
  const files = new Set(imports.map(({ file }) => file));
  const each = new Set(imports.map(({ file, line }) => `${file}:${String(line)}`));
  return [
    shownWords(
      `codemod: move can't do this yet: ${timesOf(each.size, "import")} in ${timesOf(files.size, "file")} reach back into the package they'd leave, and a package can't import the one it came from`,
    ),
    ...imports.map(({ file, line, reaches }) => shownWords(`  ${file}:${line}  ${reaches}`)),
    shownWords("nothing was changed: move those files too, or take these imports out first"),
  ];
};

const alreadyThere = ({ files }: Of<"already-there">): readonly ShownWords[] =>
  under(
    "codemod: nothing's changed, since a file is there already, or two would go to one place",
    files.map(({ file, inGit }) =>
      shownWords(
        inGit
          ? `  ${file}`
          : `  ${file}: git doesn't have it, so a run that was stopped may have left it. Once git has put the rest back, look at it, and take it away by hand`,
      ),
    ),
  );

/** What either's refused for, as slice-064a's codemods are; what was typed wrongly is told with how these two are typed. */
const sharedSaid = (refusal: CodemodRefused): readonly ShownWords[] =>
  refusal.refused === "asked-wrongly"
    ? [
        shownWords(`codemod: ${refusal.because}`),
        shownWords(`usage: ${MOVE_USAGE}`),
        shownWords(`usage: ${RENAME_USAGE}`),
      ]
    : refusalSaid(refusal);

const schemasKey = ({ places }: Of<"a-schemas-key">): readonly ShownWords[] => [
  ...under(
    "codemod: nothing's changed, since it's a key of a schema, and what was kept under the old name wouldn't be read any more",
    placesSaid(places),
  ),
  shownWords("where nothing's kept by it, --with-schema-keys goes on"),
];

const nameTaken = ({ places }: Of<"name-taken">): readonly ShownWords[] =>
  under(
    "codemod: nothing's changed, since the new name means something else here",
    placesSaid(places),
  );

const cantBeGiven = ({ places }: Of<"cant-be-given">): readonly ShownWords[] =>
  under(
    "codemod: nothing's changed, since these are imported from outside in a way that the new package's entry can't give",
    places.map(({ file, line, why }) => shownWords(`  ${file}:${line}: ${WHY_NOT[why]}`)),
  );

const isAnEntry = ({ files }: Of<"is-an-entry">): readonly ShownWords[] =>
  under(
    "codemod: nothing's changed, since these are named in their package's exports, and other packages ask for them by that name",
    files.map((file) => shownWords(`  ${file}`)),
  );

const noSuchName = ({ file }: Of<"no-such-name">): readonly ShownWords[] => [
  shownWords(`codemod: ${file} has no such name at its top, or the type has no such member`),
];

const noSuchPackage = ({ to }: Of<"no-such-package">): readonly ShownWords[] => [
  shownWords(`codemod: ${to} is in no package: make the package first, by hand`),
];

const anotherRunning = ({ note, running }: Of<"another-is-running">): readonly ShownWords[] =>
  running
    ? [
        shownWords("codemod: nothing's changed, since another move or rename is running here"),
        shownWords(`run this again once it's ended: ${note} has its process's number`),
      ]
    : [
        shownWords(
          `codemod: nothing's changed, since a move or rename here was stopped before it ended: its note is ${note}`,
        ),
        shownWords("first have git put back what it changed, and take away by hand what it made"),
        shownWords("then take the note away, and run this again"),
      ];

type Apart = Of<"a-schemas-key" | "another-is-running">;
const ownSaid = (refusal: Exclude<OwnRefused, Apart>): readonly ShownWords[] => {
  switch (refusal.refused) {
    case "no-such-name":
      return noSuchName(refusal);
    case "name-taken":
      return nameTaken(refusal);
    case "already-there":
      return alreadyThere(refusal);
    case "no-such-package":
      return noSuchPackage(refusal);
    case "reaches-back":
      return reachesBack(refusal);
    case "cant-be-given":
      return cantBeGiven(refusal);
    case "is-an-entry":
      return isAnEntry(refusal);
  }
};

export const movingRefusalSaid = (refusal: MovingRefused): readonly ShownWords[] => {
  const shared = codemodRefusedSchema.safeParse(refusal);
  if (shared.success) return sharedSaid(shared.data);
  const own = movingRefusedSchema.parse(refusal);
  if (own.refused === "another-is-running") return anotherRunning(own);
  return own.refused === "a-schemas-key" ? schemasKey(own) : ownSaid(own);
};
