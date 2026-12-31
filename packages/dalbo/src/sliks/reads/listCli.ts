import { merge, object, withDefault } from "@optique/core";
import { message } from "@optique/core/message";
import { type ShownWords, shownWords } from "dalbo-brands";
import { flagOf, nameOf, optionAsOf, optionOf } from "#src/catalog/parsers.ts";
import { optionNamed } from "#src/catalog/said.ts";
import { PASSED, refuse } from "#src/cli/args.ts";
import { author, relay, writeOf } from "#src/cli/sliceCli.ts";
import { type CommandError, succeeded } from "#src/commands/result.ts";
import { withStore } from "#src/commands/storeAccess.ts";
import { agentSchema } from "dalbo-facts";
import type { MessagePage } from "#src/pages/templates/slikShapes.ts";
import { timeSaid } from "#src/pages/templates/sliks.ts";
import { recorded } from "#src/recording/recorded.ts";
import { WHY } from "#src/recording/why.ts";
import type { Listed, SliksFilter } from "#src/sliks/queries/views.contract.ts";
import { listed, namedSchema } from "#src/sliks/queries/views.ts";
import { importedRowsIn } from "./imported.ts";
import { responseSaid } from "./owedCli.ts";

/**
 * `dalbo sliks [--from <agent>] [--to <agent>] [--unseen] [--owed]` (slice-012e, Design 2): every
 * message, oldest first, a line under each for each agent it's to; the filters narrowing. A read:
 * it writes nothing and is no look.
 */

/** A message by its writer and number, as each it relates to is named. */
type Named = MessagePage["supersededBy"][number];
const named = ({ writer, number }: Named): ShownWords => shownWords(`${writer}/${String(number)}`);

/** What follows a message's first line (answer 3): `(request)`, then supersedes, both ways. */
const notes = (page: MessagePage, request: boolean): ShownWords =>
  shownWords(
    [
      ...(request ? ["(request)"] : []),
      ...page.relations
        .filter(({ relation }) => relation === "supersedes")
        .map((one) => `(supersedes ${named(one)})`),
      ...(page.supersededBy.length === 0
        ? []
        : [`(superseded by ${page.supersededBy.map((one) => named(one)).join(", ")})`]),
    ]
      .map((note) => `  ${note}`)
      .join(""),
  );

/** An agent it's to, its line (answers 4 and 17): seen or not, its response, what answered it. */
const agentLine = (line: MessagePage["agents"][number]): ShownWords => {
  const seen = line.seen === null ? "not seen" : `seen ${timeSaid(line.seen, true)} UTC`;
  const answers =
    line.answeredBy.length === 0
      ? ""
      : `; answered by ${line.answeredBy.map((one) => named(one)).join(", ")}`;
  return shownWords(`    ${line.agent.agent}: ${seen}${responseSaid(line.response)}${answers}`);
};

/** A message: its header line, then a line for each agent it's to, in the header's order. */
const messageSaid = ({ page, request }: Listed[number]): ShownWords => {
  const to = page.to.length === 0 ? "nobody" : page.to.map(({ agent }) => agent).join(", ");
  const header = `  ${named({ writer: page.writer.agent, number: page.number })} → ${to} @ ${timeSaid(page.at, true)} UTC: ${page.firstLine}${notes(page, request)}`;
  return shownWords([header, ...page.agents.map((line) => agentLine(line))].join("\n"));
};

/** What `sliks` shows: each message kept, or `no messages`. */
export const listShown = (messages: Listed): ShownWords =>
  shownWords(
    messages.length === 0 ? "no messages" : messages.map((one) => messageSaid(one)).join("\n"),
  );

const AGENT = agentSchema.parse("cl-vk7");

export const listWords = merge(
  object({
    from: withDefault(optionOf("from", namedSchema, "AGENT", AGENT), null),
    to: withDefault(optionAsOf("sliks", "to", namedSchema, "AGENT", AGENT), null),
    unseen: withDefault(flagOf("unseen"), false),
    owed: withDefault(flagOf("owed"), false),
    author,
    relay,
  }),
  WHY,
);

/** `--unseen` or `--owed` without `--to`: whose they'd be isn't said (Design 2). */
const toNeeded = (filter: SliksFilter): CommandError | null =>
  filter.to !== null || (!filter.unseen && !filter.owed)
    ? null
    : {
        code: "AGENT_REQUIRED",
        message: message`${optionNamed(filter.unseen ? "unseen" : "owed")} needs ${optionNamed("to")}: the agent whose messages it means`,
      };

/** `dalbo sliks`: the messages the filters keep, a read. */
export const LIST = recorded(nameOf("sliks"), listWords, async (ctx, asked, cwd) => {
  const filter: SliksFilter = {
    from: asked.from,
    to: asked.to,
    unseen: asked.unseen,
    owed: asked.owed,
  };
  const needed = toNeeded(filter);
  if (needed !== null) return refuse(ctx, needed);
  const read = await withStore(ctx, cwd, writeOf(asked), async (store, { root }) => {
    const imported = await importedRowsIn(ctx, root, store);
    return imported.success ? succeeded(listed(imported.data, filter)) : imported;
  });
  if (!read.success) return refuse(ctx, read.error);
  ctx.print(listShown(read.data));
  return PASSED;
});
