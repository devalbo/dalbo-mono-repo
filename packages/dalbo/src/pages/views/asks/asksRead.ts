import { z } from "zod";
import { agentSchema, type FileText, fileTextSchema } from "dalbo-facts";
import {
  type AskLine,
  askLineSchema,
  type AskNamed,
  askedOnSchema,
  askKindSchema,
  askLackingSchema,
  askNamedSchema,
  askOpenSchema,
  type AsksFile,
  type AsksStanding,
  type AsksStandingOf,
  type AskWhole,
} from "./questions.contract.ts";

/**
 * The asks in their files' text (slice-046b, Design 2 to 4): which are open, and what each holds up. An ask is a heading,
 * `### <asker> ask <n>: <what>`, and everything under it to the next heading of its level or above.
 */

const HEADING = /^(?<level>#{2,4}) (?:(?<asker>\S+) )?ask (?<number>\d+)\b[:.]? *(?<title>.*)$/u;
/** Where it stands, after its question: the word set off, then nothing, or a day and whatever follows it. */
const STANDS =
  /(?:[-–—] |\(| {2,}|\| *)(?<word>done|closed|answered|dropped|open|later)(?:\)?|[ ,]+\d{4}-\d\d-\d\d\b.*)$/iu;
/**
 * A line of its body that closes it; not one part's answer: `in part` anywhere before its first colon, or right after it; or
 * a part's number, of one or two digits, right after the word, a day, a bracket, or `to` or `for`. A number after the colon is an answer.
 */
const CLOSING =
  /^(?:- )?\*{0,2}(?:Answered|Answer|Closed)\b(?![*,:( ]*in part\b|[^:\n]*\bin part\b|[*,( ]*(?:\d{4}-\d\d-\d\d[*,() ]*)?(?:(?:to|for) )?\(?\d{1,2}\b(?!:\d))/mu;
/** A block set off by fences, to its closing one. An ask's heading is never in one, so a fence left open hides no ask after it. */
const FENCED =
  /^[ \t]*(?<fence>(?<mark>[`~])\k<mark>{2,})[^\n]*\n(?:(?!#{2,4} (?:\S+ )?ask \d)[^\n]*\n)*?[ \t]*\k<fence>\k<mark>*[ \t]*$/gmu;
const DAY = /\d{4}-\d\d-\d\d/u;

/** One ask as its file has it. */
interface Entry {
  readonly named: AskNamed;
  readonly file: AsksFile;
  readonly title: FileText;
  readonly body: FileText;
  /** Its heading and its body, as they're written. */
  readonly whole: FileText;
}

/** The level of a heading, and none for any other line. */
const levelOf = (line: FileText) => /^#+(?= )/u.exec(line)?.[0].length ?? null;

/** A heading's parts, as `HEADING` finds them. */
const headingSchema = z.object({
  level: fileTextSchema,
  asker: fileTextSchema.optional(),
  number: fileTextSchema,
  title: fileTextSchema,
});

const linesOf = (written: FileText) => z.array(fileTextSchema).parse(written.split("\n"));

/** A file's lines from one on: as they're written, and as they're read, a fenced block's empty. */
interface Lines {
  readonly written: readonly FileText[];
  readonly read: readonly [FileText, ...(readonly FileText[])];
}

/** The ask the first line is the heading of, the rest under it; none for any other line. */
const entryAt = (file: AsksFile, { written, read }: Lines): readonly Entry[] => {
  const [line, ...under] = read;
  const found = headingSchema.safeParse(HEADING.exec(line)?.groups);
  if (!found.success) return [];
  const { level, asker, number, title } = found.data;
  const named = askNamedSchema.safeParse(`${asker ?? file.askedBy}/${number}`);
  if (!named.success) return [];
  const next = under.findIndex((after) => {
    const other = levelOf(after);
    return HEADING.test(after) || (other !== null && other <= level.length);
  });
  const end = next < 0 ? undefined : next + 1;
  return [
    {
      named: named.data,
      file,
      title: fileTextSchema.parse(title.trimEnd()),
      body: fileTextSchema.parse(read.slice(1, end).join("\n")),
      whole: fileTextSchema.parse(written.slice(0, end).join("\n").trimEnd()),
    },
  ];
};

const entriesIn = (file: AsksFile): readonly Entry[] => {
  const text = fileTextSchema.parse(file.text.replaceAll("\r\n", "\n"));
  const written = linesOf(text);
  const read = linesOf(
    fileTextSchema.parse(text.replaceAll(FENCED, (block) => block.replaceAll(/[^\n]+/gu, ""))),
  );
  return read.flatMap((line, at) =>
    entryAt(file, { written: written.slice(at), read: [line, ...read.slice(at + 1)] }),
  );
};

/** Open, put by for later, or closed: its heading's word first, and its body where the heading has none. */
const standsOf = ({ title, body }: Entry): "open" | "later" | "closed" => {
  const word = STANDS.exec(title)?.groups?.["word"]?.toLowerCase();
  if (word === "open" || word === "later") return word;
  return word !== undefined || CLOSING.test(body) ? "closed" : "open";
};

/** What's said on a line of the body that begins with `names`, the lines it goes on over among it. */
const saidOn = (body: FileText, names: "Kind" | "Asked" | "Blocks|Waits on it") => {
  const starts = new RegExp(`^(?:- )?\\*{0,2}(?:${names})\\b:?\\*{0,2}:? *(?<said>.*)$`, "u");
  const lines = body.split("\n");
  const at = lines.findIndex((line) => starts.test(line));
  const after = lines.slice(at + 1);
  const ends = after.findIndex((line) => !/^\s+[^\s-]/u.test(line));
  const first = starts.exec(lines[at] ?? "")?.groups?.["said"] ?? "";
  const rest = at < 0 ? [] : after.slice(0, ends < 0 ? undefined : ends);
  return [first, ...rest]
    .map((line) => line.trim())
    .join(" ")
    .trim();
};

/** An open ask, read: whole, or with what it lacks. */
const readOf = (entry: Entry): Pick<AsksStanding, "open" | "lacking"> => {
  const { named, file, title, body } = entry;
  const asked = title.replace(STANDS, "").trim();
  const question = asked === "" ? "it has no question in its heading" : asked;
  const kind = askKindSchema.safeParse(/^\w*/u.exec(saidOn(body, "Kind"))?.[0].toLowerCase());
  const askedOn = askedOnSchema.safeParse(DAY.exec(saidOn(body, "Asked"))?.[0]);
  const holdsUp = saidOn(body, "Blocks|Waits on it");
  const has: Readonly<Record<AskLine, boolean>> = {
    Kind: kind.success,
    Asked: askedOn.success,
    Blocks: holdsUp !== "",
  };
  const lacks = askLineSchema.options.filter((line) => !has[line]);
  const known = { named, askedOf: file.askedOf, question };
  if (lacks.length > 0) return { open: [], lacking: [askLackingSchema.parse({ ...known, lacks })] };
  const open = askOpenSchema.parse({
    ...known,
    askedBy: agentSchema.parse(named.slice(0, named.lastIndexOf("/"))),
    kind: kind.data,
    askedOn: askedOn.data,
    holdsUp,
  });
  return { open: [open], lacking: [] };
};

const byName = (one: AskNamed, other: AskNamed) =>
  one.localeCompare(other, "en", { numeric: true });

export const asksStandingOf: AsksStandingOf = (files, askedOf) => {
  const entries = files
    .filter((file) => askedOf === null || file.askedOf === askedOf)
    .flatMap((file) => entriesIn(file));
  const read = entries.filter((entry) => standsOf(entry) === "open").map((entry) => readOf(entry));
  return {
    open: read
      .flatMap(({ open }) => open)
      .toSorted(
        (one, other) => one.askedOn.localeCompare(other.askedOn) || byName(one.named, other.named),
      ),
    lacking: read
      .flatMap(({ lacking }) => lacking)
      .toSorted((one, other) => byName(one.named, other.named)),
    later: entries
      .filter((entry) => standsOf(entry) === "later")
      .map(({ named }) => named)
      .toSorted(byName),
  };
};

export const askWhole: AskWhole = (files, named) =>
  files.flatMap((file) => entriesIn(file)).find((entry) => entry.named === named)?.whole ?? null;
