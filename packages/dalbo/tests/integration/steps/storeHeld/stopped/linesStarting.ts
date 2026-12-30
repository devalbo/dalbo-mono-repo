import { type ShownWords, shownWords } from "dalbo-brands";

/** Whether `line` starts with each part in turn, one character or more between two. */
const startsWithEach = (line: ShownWords, words: readonly ShownWords[]) => {
  const [first = shownWords(""), ...parts] = words;
  const end = parts.reduce((from, part) => {
    const at = from < 0 ? -1 : line.indexOf(part, from + 1);
    return at < 0 ? -1 : at + part.length;
  }, first.length);
  return line.startsWith(first) && end >= 0;
};

/** Every line of `said` that starts with `words`, `…` standing for what varies in it. */
export const linesStarting = (said: ShownWords, words: ShownWords): readonly ShownWords[] => {
  const parts = words.split("…").map((part) => shownWords(part));
  const lines = said.split("\n").map((line) => shownWords(line));
  return lines.filter((line) => startsWithEach(line, parts));
};
