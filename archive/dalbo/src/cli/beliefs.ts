import { dropBelief, listBeliefs, refreshBelief, setBelief } from "../commands/beliefs.ts";
import { listProfiles, setProfile } from "../commands/profiles.ts";
import { renewSlot } from "../commands/slots.ts";
import { argument, command, constant, multiple, object, option, or, string } from "@optique/core";
import type { Signed } from "../commands/coord.ts";
import {
  flagged,
  type Handler,
  PASSED,
  refuse,
  settle,
  storeOf,
  storeWords,
  taking,
  valued,
} from "./args.ts";
import { renderSigned, shortId } from "./renderCoord.ts";
import { renderBeliefs, renderProfiles } from "./renderTeam.ts";

export const BELIEF_USAGE = `profiles and beliefs (each clanker's own; writes are signed --author <you>):
  dalbo profile set --purpose "<what you're for>" [--area <package or path>]...
                             your profile in this repo; needed before you hold beliefs
  dalbo profiles [--agent <clanker>] [--json]   each clanker's purpose, areas and roles
  dalbo belief set <key> --statement "<text>" --confidence <how sure> [--section "<heading>"]
         [--checked "<how>"] [--seen "<values>"] [--depends <what>]...
                             how sure: verified verified-negative reported assumed (verified says
                             --checked); what: branch:<name> path:<file> (pinned to their commit
                             now), slot:<resource>, belief:<key>
  dalbo belief refresh <key> [--confidence <how sure>] [--checked …] [--seen …] [--depends …]...
                             observed again, now: branches and files pinned where they are now
  dalbo belief drop <key>     a belief that no longer matters
  dalbo beliefs [--agent <clanker>] [--json]   each clanker's beliefs (or one's), by section,
                             with what has happened since each; refresh and drop act on your own
  dalbo renew <resource or claim> [--for <minutes>]   move your lease's end to --for (60) from now`;

const keyWords = argument(string({ metavar: "KEY" }));

/** The observation behind a belief: how it was checked, what was seen, what it rests on. */
const observationWords = {
  checked: valued("--checked", "HOW"),
  seen: valued("--seen", "VALUES"),
  depends: multiple(option("--depends", string({ metavar: "branch:B|path:F|slot:R|belief:K" }))),
} as const;

const beliefWords = or(
  command(
    "set",
    object({
      asked: constant("set"),
      key: keyWords,
      statement: valued("--statement", "TEXT"),
      confidence: valued("--confidence", "HOW-SURE"),
      section: valued("--section", "HEADING"),
      ...observationWords,
      ...storeWords,
    }),
  ),
  command(
    "refresh",
    object({
      asked: constant("refresh"),
      key: keyWords,
      confidence: valued("--confidence", "HOW-SURE"),
      ...observationWords,
      ...storeWords,
    }),
  ),
  command("drop", object({ asked: constant("drop"), key: keyWords, ...storeWords })),
);

const runBelief = taking(beliefWords, BELIEF_USAGE, async (ctx, asked, cwd) => {
  const store = storeOf(asked);
  const done = (what: string) => (signed: Signed) => {
    ctx.print(renderSigned(what, signed));
    return PASSED;
  };
  if (asked.asked === "set") {
    const { key, statement, confidence, section, checked, seen, depends } = asked;
    const given = { key, statement, confidence, section, checked, seen, depends };
    return settle(ctx, await setBelief(ctx, cwd, store, given), done("belief set"));
  }
  if (asked.asked === "refresh") {
    const { key, confidence, checked, seen } = asked;
    // No --depends keeps what it rested on; given, they replace it.
    const depends = asked.depends.length === 0 ? undefined : asked.depends;
    const given = { key, confidence, checked, seen, depends };
    return settle(ctx, await refreshBelief(ctx, cwd, store, given), done("belief refreshed"));
  }
  return settle(ctx, await dropBelief(ctx, cwd, store, asked.key), done("belief dropped"));
});

const beliefsWords = object({
  json: flagged("--json"),
  agent: valued("--agent", "CLANKER"),
  ...storeWords,
});

const renewWords = object({
  target: argument(string({ metavar: "RESOURCE-OR-CLAIM" })),
  forMinutes: valued("--for", "MINUTES"),
  ...storeWords,
});

const profileWords = command(
  "set",
  object({
    purpose: valued("--purpose", "TEXT"),
    areas: multiple(option("--area", string({ metavar: "PACKAGE-OR-PATH" }))),
    ...storeWords,
  }),
);

const profilesWords = object({
  json: flagged("--json"),
  agent: valued("--agent", "CLANKER"),
  ...storeWords,
});

/** The belief commands and `dalbo renew`, for main's table. */
export const BELIEF_HANDLERS: Readonly<Record<string, Handler>> = {
  belief: runBelief,
  profile: taking(profileWords, BELIEF_USAGE, async (ctx, asked, cwd) => {
    const given = { purpose: asked.purpose, areas: asked.areas };
    return settle(ctx, await setProfile(ctx, cwd, storeOf(asked), given), (signed) => {
      ctx.print(renderSigned("profile set", signed));
      return PASSED;
    });
  }),
  profiles: taking(profilesWords, BELIEF_USAGE, async (ctx, asked, cwd) =>
    settle(ctx, await listProfiles(ctx, cwd, storeOf(asked), asked.agent), (profiles) => {
      ctx.print(asked.json === true ? JSON.stringify(profiles, null, 2) : renderProfiles(profiles));
      return PASSED;
    }),
  ),
  beliefs: taking(beliefsWords, BELIEF_USAGE, async (ctx, asked, cwd) => {
    const profiles = await listProfiles(ctx, cwd, storeOf(asked), asked.agent);
    if (!profiles.success) {
      return refuse(ctx, profiles.error);
    }
    return settle(ctx, await listBeliefs(ctx, cwd, storeOf(asked), asked.agent), (beliefs) => {
      ctx.print(
        asked.json === true
          ? JSON.stringify(beliefs, null, 2)
          : renderBeliefs(beliefs, profiles.data),
      );
      return PASSED;
    });
  }),
  renew: taking(renewWords, BELIEF_USAGE, async (ctx, asked, cwd) => {
    const given = { target: asked.target, forMinutes: asked.forMinutes };
    return settle(ctx, await renewSlot(ctx, cwd, storeOf(asked), given), (renewed) => {
      ctx.print(
        `dalbo: renewed ${renewed.claims.map((id) => shortId(id)).join(", ")} until ${renewed.expires}`,
      );
      return PASSED;
    });
  }),
};
