import { type Repo, takesAway, textIn, writes } from "#tests/helpers/real/repo.ts";
import { meant, quotedIn, type StepWord } from "#tests/helpers/real/words.ts";

/** What a table says "I did" to a file, done (slice-066). */

type Deed = (repo: Repo, file: StepWord) => Promise<void> | void;

/** Ten lines, so that a system could tell a file that's moved by what's in it. */
export const tenLines = (file: StepWord): StepWord =>
  Array.from({ length: 10 }, (_none, at) => `line ${String(at + 1)} of ${file}\n`).join("");

const makes: Deed = (repo, file) => {
  writes(repo, file, `${file} is new\n`);
};
const changes: Deed = (repo, file) => {
  writes(repo, file, textIn(repo, file).replace(/^.*$/mu, "in other words"));
};
/** The line by its number, as `edit` has it. */
const withLine =
  (at: ReturnType<typeof Number>, line: readonly StepWord[]): Deed =>
  (repo, file) => {
    writes(
      repo,
      file,
      textIn(repo, file)
        .split("\n")
        .toSpliced(at - 1, 1, ...line)
        .join("\n"),
    );
  };

const DEEDS: ReadonlyMap<StepWord, Deed> = new Map<StepWord, Deed>([
  ["changed a line", changes],
  ["changed it", changes],
  ["took it away", takesAway],
  ["made it", makes],
  ["made it, in a folder that's new", makes],
  ["made it beside that one", makes],
  ["wrote line 3 again in other words", withLine(3, ["in other words"])],
  ["took out line 7", withLine(7, [])],
  [
    "changed a byte that's no text",
    (repo, file) => {
      writes(repo, file, textIn(repo, file).replace("\0", "\u0001\0"));
    },
  ],
]);

const MOVED = /^moved it to "[^"]+"(?:, its lines as they were)?$/u;
export const does = async (repo: Repo, file: StepWord, deed: StepWord): Promise<void> => {
  if (MOVED.test(deed)) await repo.git("mv", "--", file, quotedIn(deed));
  else await meant(DEEDS, deed)(repo, file);
};
