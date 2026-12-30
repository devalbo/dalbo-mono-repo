import { longestMatch, merge, object, optional, withDefault } from "@optique/core";
import { type Message, message, text } from "@optique/core/message";
import { shownWords } from "dalbo-brands";
import { agentSchema, sliceStateSchema } from "dalbo-facts";
import { z } from "zod";
import {
  argumentOf,
  commandOf,
  flagOf,
  nameOf,
  optionAsOf,
  optionOf,
} from "#src/catalog/parsers.ts";
import { commandWords, optionNamed } from "#src/catalog/said.ts";
import { PASSED, refuse, sayUnread, settle, UNABLE } from "#src/cli/args.ts";
import { author, relay, writeOf } from "#src/cli/sliceCli.ts";
import { succeeded } from "#src/commands/result.ts";
import { sliceFactsOf } from "#src/commands/sliceView.ts";
import { withStore } from "#src/commands/storeAccess.ts";
import { recorded } from "#src/recording/recorded.ts";
import { WHY } from "#src/recording/why.ts";
import { VIEW_CONFLICTS } from "./conflictsCli.ts";
import { VIEW_QUESTIONS } from "#src/pages/views/asks/questionsCli.ts";
import { VIEW_CHECKS } from "#src/pages/views/checks/checksCli.ts";
import { VIEW_CLANKERS } from "#src/pages/views/clankers/clankersCli.ts";
import { NOT_BUILT_YET, PLAN_BROUGHT_BY } from "./roadmapHoles.ts";
import { broughtSaid, roadmapPrinted } from "./roadmapPrinted.ts";
import { roadmapAnswer } from "./roadmapRows.ts";
import {
  type RoadmapFlavor,
  roadmapFlavorSchema,
  terminalWidthSchema,
  type ViewFormat,
  viewFormatSchema,
  viewListedSchema,
} from "./view.contract.ts";

/**
 * `dalbo view` (slice-039): each view a question answered from the rows. Alone, it lists them; `view roadmap` is the
 * open slices, in an order to read in. Reads, which ask git nothing.
 */

const VIEWS = z.array(viewListedSchema).parse([
  { view: "roadmap", answers: "which slices are open, in an order to read them in" },
  { view: "conflicts", answers: "which slices' branches conflict with main, as it is now" },
  { view: "questions", answers: "what's asked of a person or a clanker, and not answered yet" },
  { view: "clankers", answers: "every clanker, and whom to poll" },
  { view: "checks", answers: "who has this computer's workers now, and who's waiting" },
]);

/** `dalbo view`: each view there is, and what it answers. No store's opened, so it needs no author. */
export const VIEW = recorded(nameOf("view"), merge(object({ author, relay }), WHY), (ctx) => {
  const wide = Math.max(...VIEWS.map(({ view }) => view.length));
  const lines = VIEWS.map(({ view, answers }) => `${view.padEnd(wide)}  ${answers}`);
  ctx.print(shownWords(lines.join("\n")));
  return Promise.resolve(PASSED);
});

const ROADMAP = "view roadmap";

const roadmapWords = merge(
  object({
    flavor: withDefault(argumentOf(ROADMAP, "flavor", roadmapFlavorSchema, "short"), "short"),
    owner: optional(
      optionAsOf(ROADMAP, "owner", agentSchema, "AGENT", agentSchema.parse("devalbo")),
    ),
    state: optional(optionAsOf(ROADMAP, "state", sliceStateSchema, "STATE", "planned")),
    all: withDefault(flagOf("all"), false),
    format: withDefault(optionOf("format", viewFormatSchema, "FORMAT", "table"), "table"),
    showGrid: withDefault(flagOf("show-grid"), false),
    author,
    relay,
  }),
  WHY,
);

/** A grid's width where there's no terminal to ask. */
const NO_TERMINAL = terminalWidthSchema.parse(100);

/** Two words given that don't go together; null where they do. */
const clashOf = (asked: {
  readonly flavor: RoadmapFlavor;
  readonly format: ViewFormat;
  readonly all: boolean;
  readonly showGrid: boolean;
}): Message | null => {
  if (asked.all && asked.flavor !== "full") {
    return message`${optionNamed("all")} goes with full alone: ${text(commandWords(ROADMAP))} full ${optionNamed("all")}`;
  }
  return asked.showGrid && asked.format === "markdown"
    ? message`${optionNamed("show-grid")} is for a table, never with ${optionNamed("format")} markdown`
    : null;
};

/** `dalbo view roadmap`. */
export const VIEW_ROADMAP = recorded(
  nameOf(ROADMAP),
  roadmapWords,
  async (ctx, asked, cwd, usage) => {
    const { flavor, format, all } = asked;
    if (flavor === "plan") {
      const by = broughtSaid({ broughtBy: PLAN_BROUGHT_BY, stands: "no-slice" });
      return refuse(ctx, {
        code: "NOT_BUILT",
        message: message`${text(`${commandWords(ROADMAP)} plan isn't built yet: ${by}`)}`,
      });
    }
    const clash = clashOf(asked);
    if (clash !== null) {
      sayUnread(ctx, clash, usage);
      return UNABLE;
    }
    const given = { flavor, owner: asked.owner ?? null, state: asked.state ?? null, all };
    const across = asked.showGrid ? (ctx.terminalAcross ?? NO_TERMINAL) : null;
    const read = await withStore(ctx, cwd, writeOf(asked), async (store, { repoId }) => {
      const sliceFacts = await sliceFactsOf(store.list, repoId);
      return succeeded(roadmapAnswer(sliceFacts, given, NOT_BUILT_YET));
    });
    return settle(ctx, read, (answer) => {
      ctx.print(roadmapPrinted(answer, flavor, format, across));
      return PASSED;
    });
  },
);

/** The `view` group: the longest match, so a view named is read before the list of them. */
export const VIEW_GROUP = longestMatch(
  commandOf(ROADMAP, VIEW_ROADMAP.parser),
  commandOf("view conflicts", VIEW_CONFLICTS.parser),
  commandOf("view questions", VIEW_QUESTIONS.parser),
  commandOf("view clankers", VIEW_CLANKERS.parser),
  commandOf("view checks", VIEW_CHECKS.parser),
  VIEW.parser,
);
