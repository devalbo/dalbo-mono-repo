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
type Lines = readonly StepWord[];
const edits =
  (edited: (lines: Lines) => Lines): Deed =>
  (repo, file) => {
    const lines = textIn(repo, file).split("\n");
    writes(repo, file, edited(lines).join("\n"));
  };

const DEEDS: ReadonlyMap<StepWord, Deed> = new Map<StepWord, Deed>([
  ["changed a line", changes],
  ["changed it", changes],
  ["took it away", takesAway],
  ["made it", makes],
  ["made it, in a folder that's new", makes],
  ["made it beside that one", makes],
  ["wrote line 3 again in other words", edits((lines) => lines.toSpliced(2, 1, "in other words"))],
  ["took out line 7", edits((lines) => lines.toSpliced(6, 1))],
  [
    "changed a byte that's no text",
    (repo, file) => {
      writes(repo, file, textIn(repo, file).replace("\0", "\u0001\0"));
    },
  ],
]);

const MOVED = /^moved it to "[^"]+"(?:, its lines as they were)?$/u;
const moves =
  (to: StepWord): Deed =>
  async ({ git }, file) => {
    await git("mv", "--", file, to);
  };
export const does = async (repo: Repo, file: StepWord, deed: StepWord): Promise<void> => {
  const how = MOVED.test(deed) ? moves(quotedIn(deed)) : meant(DEEDS, deed);
  await how(repo, file);
};
