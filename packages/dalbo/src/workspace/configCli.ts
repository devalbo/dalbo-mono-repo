import { merge, object, optional } from "@optique/core";
import { message, text } from "@optique/core/message";
import { findSimilar } from "@optique/core/suggestion";
import { defaultBranded, type Inferred, shownWords } from "dalbo-brands";
import { z } from "zod";
import { author } from "../catalog/common.ts";
import { argumentOf, nameOf } from "../catalog/parsers.ts";
import { wordOf } from "../catalog/ids.ts";
import { commandWords } from "../catalog/said.ts";
import { PASSED, refuse } from "../cli/args.ts";
import { recorded } from "../recording/recorded.ts";
import { WHY } from "../recording/why.ts";
import type { SettingStanding } from "./config.contract.ts";
import { faultsSaid, settingsTable, settingWhole } from "./configShown.ts";

/** `dalbo config` (slice-043): every setting there is. It opens no store, so it needs no author. */

/** A setting or a section asked for, not yet known to be one. */
const askedNameSchema = defaultBranded("SettingAsked", z.string().min(1)).schema();

/** `--exit` when the file isn't right: found, not refused. */
const FOUND_WRONG = 1;

const configWords = merge(
  object({
    setting: optional(
      argumentOf("config", "setting", askedNameSchema, askedNameSchema.parse("featureFlags")),
    ),
    author,
  }),
  WHY,
);

const sectionOf = ({ name }: SettingStanding) => name.slice(0, name.indexOf("."));

/** Whether a setting is the one asked for by its whole name. */
const isNamed = ({ name }: SettingStanding, asked: unknown) => name === asked;

/** The names nearest `asked`, of the settings and the sections there are. */
const nearest = (settings: readonly SettingStanding[], asked: Inferred<typeof askedNameSchema>) =>
  findSimilar(asked, [...new Set(settings.flatMap((each) => [each.name, sectionOf(each)]))], {
    maxSuggestions: 1,
    maxDistance: asked.length,
  });

const NOWHERE = shownWords(
  `there's no JSON store here, so there's nowhere to set one yet: ${commandWords("init")} ${wordOf("root")} sets one up`,
);

export const CONFIG = recorded(nameOf("config"), configWords, async (ctx, { setting }) => {
  const judged = await ctx.workspaceConfig.judged();
  const { settings } = judged.shown;
  const one = settings.find((each) => isNamed(each, setting));
  const several =
    setting === undefined ? settings : settings.filter((each) => sectionOf(each) === setting);
  if (setting !== undefined && one === undefined && several.length === 0) {
    const [near] = nearest(settings, setting);
    return refuse(ctx, {
      code: "SETTING_NOT_FOUND",
      message: message`there's no setting or section ${text(setting)}${text(near === undefined ? "" : `: did you mean ${near}?`)}`,
    });
  }
  ctx.print(shownWords(one === undefined ? settingsTable(several) : settingWhole(one)));
  if (judged.file === null) ctx.print(NOWHERE);
  const faults = faultsSaid(judged);
  if (faults === null) return PASSED;
  ctx.print(shownWords(`\n${faults}`));
  ctx.recording?.found();
  return FOUND_WRONG;
});
