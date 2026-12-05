import type { Context } from "../adapters/ports.ts";
import { AREA } from "../facts/coordSchema.ts";
import type { Stored } from "../facts/schema.ts";
import type { FactStore } from "../facts/store.ts";
import { newestFirst, ofRepo, plainly, type Signed, signAndWrite } from "./coord.ts";
import { type StoreArgs, withStore } from "./facts.ts";
import { type CommandResult, failed, succeeded } from "./result.ts";
import { rolesNow } from "./team.ts";

/**
 * Clanker profiles: each clanker's purpose in a repo, the areas it's concerned with, and its roles.
 * A clanker suggests its own and the maintainer approves; a clanker writes beliefs only once it has
 * one, so every belief belongs to a known clanker.
 */

/** `dalbo profile set --purpose … [--area …]...`: your profile in this repo; again, to change it. */
export const setProfile = (
  ctx: Context,
  from: string,
  args: StoreArgs,
  given: { readonly purpose?: string; readonly areas: readonly string[] },
): Promise<CommandResult<Signed>> => {
  const bad = given.areas.find((area) => !AREA.test(area));
  if (bad !== undefined) {
    return Promise.resolve(
      failed("FACT_INVALID", `--area ${bad}: one package or path each, with no spaces`),
    );
  }
  return signAndWrite(
    ctx,
    from,
    args,
    plainly(({ at, repo, me }) => ({
      type: "profile",
      repo,
      agent: me,
      purpose: given.purpose,
      areas: given.areas.length === 0 ? null : given.areas.join(" "),
      at,
    })),
  );
};

/** A clanker's profile now: its purpose, areas and roles. */
export interface ProfileView {
  readonly agent: string;
  readonly purpose: string;
  readonly areas: readonly string[];
  readonly roles: readonly string[];
  readonly at: string;
}

/** Each clanker's latest profile in the repo, by name, with the roles it holds now. */
export const viewProfiles = (facts: {
  readonly profile: readonly Stored<"profile">[];
  readonly role: readonly Stored<"role">[];
}): readonly ProfileView[] => {
  const roles = rolesNow(facts.role);
  const latest = new Map<string, Stored<"profile">>();
  for (const profile of facts.profile.toSorted(newestFirst)) {
    if (!latest.has(profile.agent)) {
      latest.set(profile.agent, profile);
    }
  }
  return [...latest.values()]
    .map((profile) => ({
      agent: profile.agent,
      purpose: profile.purpose,
      areas: profile.areas === null ? [] : profile.areas.split(" "),
      roles: roles.get(profile.agent) ?? [],
      at: profile.at,
    }))
    .toSorted((a, b) => a.agent.localeCompare(b.agent));
};

/** `dalbo profiles [--agent a]`: every clanker's profile in this repo, or one's. */
export const listProfiles = async (
  ctx: Context,
  from: string,
  args: StoreArgs,
  agent?: string,
): Promise<CommandResult<readonly ProfileView[]>> => {
  const facts = await withStore(ctx, from, args, async (store, repo) => ({
    profile: ofRepo(await store.list("profile"), repo),
    role: await store.list("role"),
  }));
  return facts.success
    ? succeeded(
        viewProfiles(facts.data).filter((each) => agent === undefined || each.agent === agent),
      )
    : facts;
};

/** Refused unless `me` has a profile in this repo: a belief belongs to a known clanker. */
export const profiled = async (
  store: FactStore,
  repo: string,
  me: string,
): Promise<CommandResult<null>> =>
  ofRepo(await store.list("profile"), repo).some((profile) => profile.agent === me)
    ? succeeded(null)
    : failed(
        "PROFILE_REQUIRED",
        `${me} has no profile in this repo: suggest one first (dalbo profile set --purpose "…" --area …)`,
      );
