import { type ShownWords, shownWords } from "dalbo-brands";
import { type Clock, type FilePath, filePathSchema } from "dalbo-facts";

/** A store's files set aside by hand, as a refusal prints it to be run: never deleted, and each by a name that says when. */

/** A time in a file's name: `20261213T082200Z`. */
const stamp = (now: ReturnType<Clock["now"]>) =>
  new Date(now).toISOString().replaceAll(/[-:]/gu, "").replace(/\.\d+/u, "");

/** A path in a printed command: in double quotes, `"`, `$`, `` ` `` and `\` escaped (choice 8). */
const quoted = (path: FilePath): ShownWords =>
  shownWords(`"${path.replaceAll(/["$`\\]/gu, String.raw`\$&`)}"`);

/** The `mv` of each of `files`, one after another. */
export const setAside = (files: readonly FilePath[], now: ReturnType<Clock["now"]>): ShownWords => {
  const end = `-aside-${stamp(now)}`;
  const moves = files.map((file) => {
    const to = filePathSchema.parse(`${file}${end}`);
    return `mv ${quoted(file)} ${quoted(to)}`;
  });
  return shownWords(moves.join(", then "));
};
