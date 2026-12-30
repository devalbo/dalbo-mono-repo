import { type ShownWords, shownWords } from "dalbo-brands";
import { type FileText, fileTextSchema, type Timestamp } from "dalbo-facts";
import type { InboxPage, IndexPage, Marked, MessagePage } from "./slikShapes.ts";

/**
 * The sliks' three pages' templates (slice-012c, R7: a typed TypeScript function from a structure
 * to the page's text). A message's page is `templates/message.md`'s version 1: its header line,
 * then its body; below them, each agent it's to (R5). An inbox and an index have no template of
 * their own: one form each, from practice P32 and the shape most of the hand-kept boxes share.
 * Each says it's rendered, and is never edited by hand.
 */

/** The line every slik page carries: what it's rendered from, and that it's never edited by hand. */
export const SLIK_GENERATED = shownWords(
  "Rendered by dalbo from the store's day logs, `store/days/`, at each write: never edited by hand.",
);

const BLANK = shownWords("");

const textOf = (lines: readonly ShownWords[]): FileText =>
  fileTextSchema.parse(`${lines.join("\n")}\n`);

/** A time as a message's header says it, `Dec 20 18:48:11`, UTC; to the minute with `seconds` false. */
export const timeSaid = (at: Timestamp, seconds: boolean): ShownWords => {
  const time = new Date(at);
  const clock = time.toISOString().slice(11, seconds ? 19 : 16);
  const month = time.toLocaleString("en-US", { month: "short", timeZone: "UTC" });
  return shownWords(`${month} ${String(time.getUTCDate())} ${clock}`);
};

const markedSaid = ({ icon, agent }: Marked) => shownWords(`${icon} ${agent}`);

/** The header line, as `templates/message.md` version 1 has it. */
const headerOf = (page: MessagePage): ShownWords => {
  const to = page.to.length === 0 ? "no one" : page.to.map(({ agent }) => agent).join(", ");
  const tags = [
    `msg ${String(page.number)}`,
    ...page.relations.map(
      ({ relation, writer, number }) => `${relation} ${writer} msg ${String(number)}`,
    ),
    ...page.supersededBy.map(
      ({ writer, number }) => `superseded by ${writer} msg ${String(number)}`,
    ),
  ];
  return shownWords(
    `${markedSaid(page.writer)} → ${to} @ ${timeSaid(page.at, true)} UTC [${tags.join(", ")}]: ${page.firstLine}`,
  );
};

/** An agent it's to: seen when, its response, and its messages answering it; or not seen. */
const agentLine = (one: MessagePage["agents"][number]): ShownWords => {
  const parts = [one.seen === null ? "not seen" : `seen ${timeSaid(one.seen, false)}`];
  if (one.response !== null) {
    const { label, because } = one.response;
    parts.push(because === null ? label : `${label}: ${because}`);
  }
  if (one.answeredBy.length > 0) {
    const answers = one.answeredBy.map(({ number }) => `msg ${String(number)}`);
    parts.push(`answered by ${answers.join(", ")}`);
  }
  return shownWords(`- ${markedSaid(one.agent)}: ${parts.join("; ")}`);
};

/**
 * A message's own lines: its header line and body, then each agent it's to. `sliks rx` prints
 * them so (slice-012d, the contract's answer 10), the page's note left to the page.
 */
export const messageLines = (page: MessagePage): readonly ShownWords[] => [
  headerOf(page),
  ...(page.body === "" ? [] : [BLANK, shownWords(page.body)]),
  BLANK,
  shownWords("## To"),
  BLANK,
  ...(page.agents.length === 0
    ? [shownWords("No one.")]
    : page.agents.map((one) => agentLine(one))),
];

/** A message's page: its own lines, then the note every slik page carries. */
export const messagePageText = (page: MessagePage): FileText =>
  textOf([...messageLines(page), BLANK, SLIK_GENERATED]);

/** An agent's inbox: where it's read up to, then a line a message it's seen, oldest first. */
export const inboxPageText = (page: InboxPage): FileText => {
  const upTo = page.readUpTo.map(({ writer, number }) => `${writer} ${String(number)}`);
  return textOf([
    shownWords(
      `# ${markedSaid(page.agent)}'s inbox: messages received, read, and what answers them`,
    ),
    BLANK,
    SLIK_GENERATED,
    BLANK,
    shownWords(`**Read up to:** ${upTo.length === 0 ? "none yet" : upTo.join(", ")}`),
    BLANK,
    ...page.lines.map((line) => {
      const head = `- ${markedSaid(line.writer)} msg ${String(line.number)}, read ${timeSaid(line.seen, false)}: ${line.firstLine}`;
      const answered = line.answeredBy.map(
        ({ writer, number }) => `${writer} msg ${String(number)}`,
      );
      return shownWords(
        answered.length === 0 ? head : `${head}; answered by ${answered.join(", ")}`,
      );
    }),
  ]);
};

/** A writer's messages to one agent, a line each, by number. */
export const indexPageText = (page: IndexPage): FileText =>
  textOf([
    shownWords(`# ${markedSaid(page.writer)}'s messages to ${markedSaid(page.to)}`),
    BLANK,
    SLIK_GENERATED,
    BLANK,
    ...page.lines.map((line) =>
      shownWords(
        `- msg ${String(line.number)}, ${timeSaid(line.at, true)} UTC: ${line.firstLine} (to ${line.to.map(({ agent }) => agent).join(", ")})`,
      ),
    ),
  ]);
