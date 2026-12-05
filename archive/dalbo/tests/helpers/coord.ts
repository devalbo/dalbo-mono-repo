import { inStore, type StoreArgs } from "../../src/commands/facts.ts";
import { REPO } from "./coordFacts.ts";
import type { CommandResult } from "../../src/commands/result.ts";
import { type Fake, type FakeOptions, fakeContext, workspaceFiles } from "./fakeContext.ts";

/** Where coordination commands run from in tests. */
export const HERE = "/repo/packages/p";

/** The store options for an agent: the default store, as `author`. */
export const as = (author?: string): StoreArgs => ({ store: undefined, author, relay: undefined });

/** A clock that ticks a second per reading, from 2026-12-03T10:00:00Z. */
export const ticking = (readings = 200): readonly number[] =>
  Array.from({ length: readings }, (_, index) => Date.UTC(2026, 11, 3, 10) + index * 1000);

/** A workspace with a ticking clock. */
export const coordContext = (options: FakeOptions = {}): Fake =>
  fakeContext({ files: workspaceFiles(), clock: ticking(), ...options });

/** A command's data, or a test failure naming its error. */
export const dataOf = <T>(result: CommandResult<T>): T => {
  if (!result.success) {
    throw new Error(`${result.error.code}: ${result.error.message}`);
  }
  return result.data;
};

/** The clankers with profiles in `clankersContext`: beliefs need one. */
export const PROFILED = ["clanker-1", "clanker-c7"] as const;

/** A coordination fake whose clankers (PROFILED) each have a profile, as beliefs need. */
export const clankersContext = async (options: FakeOptions = {}): Promise<Fake> => {
  const fake = coordContext(options);
  const profiles = PROFILED.map((agent) => ({
    type: "profile" as const,
    repo: REPO,
    agent,
    purpose: `${agent}'s work`,
    areas: null,
    at: "2026-12-03T09:00:00.000Z",
  }));
  await inStore(fake.ctx, HERE, { kind: "sqlite", author: "maintainer" }, (store) =>
    store.write(profiles),
  );
  return fake;
};

/** Draws areas of code by name (each its own project), as `slice link --affects` needs them. */
export const drawAreas = async (fake: Fake, ...names: readonly string[]): Promise<Fake> => {
  const areas = names.map((area) => ({
    type: "area" as const,
    repo: REPO,
    area,
    projects: area,
    paths: null,
    principal: null,
    note: null,
    at: "2026-12-03T09:00:00.000Z",
  }));
  await inStore(fake.ctx, HERE, { kind: "sqlite", author: "maintainer" }, (store) =>
    store.write(areas),
  );
  return fake;
};
