import { merge, object, optional } from "@optique/core";
import { commandLine, lineBreak, message, value } from "@optique/core/message";
import { shownWords } from "dalbo-brands";
import { type Agent, agentSchema, type FilePath, filePathSchema } from "dalbo-facts";
import type { Context } from "#src/adapters/ports.ts";
import { argumentOf, nameOf, optionOf } from "#src/catalog/parsers.ts";
import { suggested } from "#src/catalog/said.ts";
import { PASSED, refuse } from "#src/cli/args.ts";
import { author, relay } from "#src/cli/sliceCli.ts";
import { type CommandResult, failed, succeeded } from "#src/commands/result.ts";
import { recorded } from "#src/recording/recorded.ts";
import { WHY } from "#src/recording/why.ts";
import { jsonPlaceFrom } from "#src/workspace/configPlace.ts";
import { asksPrinted } from "./asksPrinted.ts";
import { asksStandingOf, askWhole } from "./asksRead.ts";
import { askedOnSchema, askNamedSchema, ASKS_FOLDER, type AsksFile } from "./questions.contract.ts";

/** `dalbo view questions` (slice-046b): what's asked and not answered yet, from the asks' files. It opens no store and asks git nothing. */

const VIEW = "view questions";

/** The agent a file or a folder is named for, `for-<agent>` or `from-<agent>.md`; none for any other. */
const agentIn = (path: FilePath, named: RegExp): readonly Agent[] => {
  const found = named.exec(path.slice(path.lastIndexOf("/") + 1))?.groups?.["agent"];
  const agent = agentSchema.safeParse(found);
  return agent.success ? [agent.data] : [];
};

/** Every asker's file, read. */
const asksUnder = async (
  files: Context["files"],
  folder: FilePath,
): Promise<readonly AsksFile[]> => {
  const rows = await files.list(folder);
  const found = await Promise.all(
    rows.flatMap((path) =>
      agentIn(path, /^for-(?<agent>.+)$/u).map(async (askedOf) => {
        const list = await files.list(path);
        return list.flatMap((at) =>
          agentIn(at, /^from-(?<agent>.+)\.md$/u).map((askedBy) => ({ askedOf, askedBy, at })),
        );
      }),
    ),
  );
  return Promise.all(
    found.flat().map(async ({ askedOf, askedBy, at }) => {
      const text = await files.readText(at);
      return {
        askedOf,
        askedBy,
        text,
      };
    }),
  );
};

const asksHere = async (
  ctx: Context,
  cwd: FilePath,
): Promise<CommandResult<readonly AsksFile[]>> => {
  const place = await jsonPlaceFrom(ctx, cwd);
  if (!place.success) return place;
  if (place.data === null) {
    return failed(
      "JSON_STORE_REQUIRED",
      message`the asks are files under a JSON store's root, and this repo has none`,
    );
  }
  const folder = filePathSchema.parse(`${place.data.root}/${ASKS_FOLDER}`);
  const asks = await asksUnder(ctx.files, folder);
  return succeeded(asks);
};

export const VIEW_QUESTIONS = recorded(
  nameOf(VIEW),
  merge(
    object({
      ask: optional(argumentOf(VIEW, "ask", askNamedSchema, askNamedSchema.parse("cl-rv1/1"))),
      of: optional(optionOf("for", agentSchema, "AGENT", agentSchema.parse("devalbo"))),
      author,
      relay,
    }),
    WHY,
  ),
  async (ctx, { ask, of }, cwd) => {
    const found = await asksHere(ctx, cwd);
    if (!found.success) return refuse(ctx, found.error);
    if (ask === undefined) {
      const today = askedOnSchema.parse(new Date(ctx.now()).toISOString().slice(0, 10));
      ctx.print(asksPrinted(asksStandingOf(found.data, of ?? null), today));
      return PASSED;
    }
    const asked = found.data.filter(({ askedOf }) => of === undefined || askedOf === of);
    const whole = askWhole(asked, ask);
    if (whole === null) {
      return refuse(ctx, {
        code: "ASK_NOT_FOUND",
        message: message`no ask ${value(ask)} in ${value(ASKS_FOLDER)}${lineBreak()}${commandLine(suggested(VIEW, [], ""))} lists those there are`,
      });
    }
    ctx.print(shownWords(whole));
    return PASSED;
  },
);
