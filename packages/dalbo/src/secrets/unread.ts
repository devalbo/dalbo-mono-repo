import { type CliWord, cliWordSchema } from "../cli/words.ts";
import { agentNameSchema } from "../facts/kinds/brands.ts";
import {
  isAgentValued,
  kindOf,
  markOf,
  type TermWord,
  termWordSchema,
} from "../recording/marks.ts";
import { type Part, type ReadWord, type ReadWords, startsWithDash } from "../recording/reader.ts";
import { inlineAt, isPlaceholder, WITHHELD, withheldAs } from "./withheld.ts";

/** A value not read: an agent's name, and only that, kept (C7); a withheld option's, its kind (C9); else withheld. */
const valueKept = (option: TermWord, value: CliWord, known: boolean): CliWord => {
  if (value === "" || isPlaceholder(value)) return value;
  const agent = known && markOf(option) === "safe" && isAgentValued(option);
  if (agent && agentNameSchema.safeParse(value).success) return value;
  const kind = known ? kindOf(option) : null;
  return kind === null ? WITHHELD : withheldAs(kind);
};

/** An option's word in words not read: its name as typed, a value after `=` or `:` as `valueKept`. */
const optionKept = (word: CliWord, part: Part): CliWord => {
  const at = inlineAt(word);
  if (at === -1) return word;
  const option = termWordSchema.parse(word.slice(0, at));
  const known = part.is === "option" && part.known;
  return cliWordSchema.parse(
    `${option}${word.charAt(at)}${valueKept(option, cliWordSchema.parse(word.slice(at + 1)), known)}`,
  );
};

/** An option's name (C10): `-`, `--` or a Mac's dash, a letter, letters, digits, dashes; or `--`. */
const OPTION_NAME = /^(?:-{1,2}|[\u2013\u2014])[A-Za-z][A-Za-z0-9-]*$|^--$/u;

/** A dashed word's name: before `=` or `:` where one is given inline. */
const nameIn = (word: CliWord): string => {
  const at = inlineAt(word);
  return at === -1 ? word : word.slice(0, at);
};

/** One word of a command dalbo couldn't read, as A2 keeps it. */
const unreadWord = ({ word, part }: ReadWord): CliWord => {
  if (part.is === "command" || isPlaceholder(word)) return word;
  if (startsWithDash(word))
    return OPTION_NAME.test(nameIn(word)) ? optionKept(word, part) : WITHHELD;
  if (part.is === "value" && part.of !== null) return valueKept(part.of, word, true);
  return WITHHELD;
};

/** A command not read (A2, C7, C9, C10): its names, option names, agents' names; the rest `<withheld>`, a run one. */
export const judgedUnread = (read: ReadWords): readonly CliWord[] =>
  read
    .map((each) => unreadWord(each))
    .filter((word, at, all) => word !== WITHHELD || all[at - 1] !== WITHHELD);
