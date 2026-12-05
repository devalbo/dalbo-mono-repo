import type { Context } from "../adapters/ports.ts";
import type { AGENT_STATES, ROLE_ACTIONS } from "../facts/coordSchema.ts";
import type { Stored } from "../facts/schema.ts";
import { newestFirst, ofRepo, plainly, type Signed, signAndWrite } from "./coord.ts";
import { type StoreArgs, withStore } from "./facts.ts";
import { type CommandResult, succeeded } from "./result.ts";

/** `dalbo agent set`: what this agent is doing now. */
export const setAgent = (
  ctx: Context,
  from: string,
  args: StoreArgs,
  state: {
    readonly state?: string;
    readonly slice?: string;
    readonly branch?: string;
    readonly note?: string;
  },
): Promise<CommandResult<Signed>> =>
  signAndWrite(
    ctx,
    from,
    args,
    plainly(({ me, at, repo }) => ({
      type: "agentState",
      repo,
      agent: me,
      state: state.state,
      slice: state.slice ?? null,
      branch: state.branch ?? null,
      note: state.note ?? null,
      at,
    })),
  );

/** `dalbo role grant|revoke`: a role given to an agent, or taken away. Recorded; nothing enforces it. */
export const setRole = (
  ctx: Context,
  from: string,
  args: StoreArgs,
  role: {
    readonly action: (typeof ROLE_ACTIONS)[number];
    readonly agent?: string;
    readonly role?: string;
  },
): Promise<CommandResult<Signed>> =>
  signAndWrite(
    ctx,
    from,
    args,
    plainly(({ at }) => ({
      type: "role",
      agent: role.agent,
      role: role.role,
      action: role.action,
      at,
    })),
  );

/** An agent now: its latest state (if it set one) and the roles it holds. */
export interface AgentView {
  readonly agent: string;
  readonly state: (typeof AGENT_STATES)[number] | null;
  readonly slice: string | null;
  readonly branch: string | null;
  readonly note: string | null;
  readonly at: string | null;
  readonly roles: readonly string[];
}

/** Each agent's roles now: every grant or revoke, oldest first, the last one for a role standing. */
export const rolesNow = (
  roles: readonly Stored<"role">[],
): ReadonlyMap<string, readonly string[]> => {
  const held = new Map<string, Set<string>>();
  for (const { agent, role, action } of roles.toSorted((a, b) => newestFirst(b, a))) {
    const set = held.get(agent) ?? new Set<string>();
    held.set(agent, set);
    if (action === "grant") {
      set.add(role);
    } else {
      set.delete(role);
    }
  }
  return new Map([...held].map(([agent, set]) => [agent, [...set].toSorted()]));
};

/** Every agent that set a state or holds a role, by name. */
export const viewAgents = (facts: {
  readonly agentState: readonly Stored<"agentState">[];
  readonly role: readonly Stored<"role">[];
}): readonly AgentView[] => {
  const roles = rolesNow(facts.role);
  const latest = facts.agentState.toSorted(newestFirst);
  const names = new Set([...latest.map((each) => each.agent), ...roles.keys()]);
  return [...names].toSorted().map((agent) => {
    const now = latest.find((each) => each.agent === agent);
    return {
      agent,
      state: now?.state ?? null,
      slice: now?.slice ?? null,
      branch: now?.branch ?? null,
      note: now?.note ?? null,
      at: now?.at ?? null,
      roles: roles.get(agent) ?? [],
    };
  });
};

/** `dalbo agents`: every agent, what it's doing, and its roles. */
export const listAgents = async (
  ctx: Context,
  from: string,
  args: StoreArgs,
): Promise<CommandResult<readonly AgentView[]>> => {
  const facts = await withStore(ctx, from, args, async (store, repo) => ({
    agentState: ofRepo(await store.list("agentState"), repo),
    role: await store.list("role"),
  }));
  return facts.success ? succeeded(viewAgents(facts.data)) : facts;
};
