import type { Commit } from "dalbo-facts";
import { QuickPickleWorld } from "quickpickle";
import type { Asks } from "./asks.ts";
import { newPlace, type Place } from "./place.ts";
import { newRepo, type Repo } from "./repo.ts";
import { systemCalled } from "./systems.ts";
import type { StepWord } from "./words.ts";

/** A scenario of version control: its throwaway place, its repos and commits by the names it gives them, and what it was told (slice-066). */

/** One thing of a scenario's, put there by a step and read by a later one. */
export interface Kept<T> {
  readonly set: (told: Told, it: T) => void;
  readonly get: (told: Told) => T;
}
export const kept = <T>(what: StepWord): Kept<T> => {
  const by = new WeakMap<Scene, { readonly it: T }>();
  return {
    set: ({ scene }, it) => {
      by.set(scene, { it });
    },
    get: ({ scene }) => {
      const has = by.get(scene);
      if (has === undefined) throw new Error(`no step has given ${what} yet`);
      return has.it;
    },
  };
};

export interface Scene {
  readonly place: Place;
  readonly repos: Map<StepWord, Repo>;
  readonly commits: Map<StepWord, Commit>;
}
/** As much of the world as a step is given. */
export interface Told {
  readonly scene: Scene;
}
export class VersionsWorld extends QuickPickleWorld {
  readonly scene: Scene = { place: newPlace(), repos: new Map(), commits: new Map() };
}

const systems = kept<ReturnType<typeof systemCalled>>("a system");
const asking = kept<Asks>("a system");
/** What the scenario's system can be asked. */
export const asksOf = (told: Told): Asks => asking.get(told);
/** The same, of a repo in another place, whose person has other settings. */
export const asksIn = (told: Told, place: Place): Asks => systems.get(told)(place.startsWith({}));
/** The scenario is of this system: the first thing any does, so one that isn't built stops here. */
export const isOf = (told: Told, system: StepWord): void => {
  systems.set(told, systemCalled(system));
  asking.set(told, asksIn(told, told.scene.place));
};

/** The one a scenario calls "the repo", having no other name for it. */
export const THE_REPO = "repo";
/** Remembers a repo, by its name or as the one there is. */
export const remembers = ({ scene }: Told, repo: Repo, name: StepWord = THE_REPO): Repo => {
  scene.repos.set(name, repo);
  return repo;
};
export const repoOf = ({ scene }: Told, name: StepWord = THE_REPO): Repo => {
  const repo = scene.repos.get(name);
  if (repo === undefined) throw new Error(`no step has made ${name} yet`);
  return repo;
};
/** The scenario's system, and a new repo of it. */
export const begins = async (
  told: Told,
  system: StepWord,
  branch: StepWord = "main",
): Promise<Repo> => {
  isOf(told, system);
  const repo = await newRepo(told.scene.place, THE_REPO, branch);
  return remembers(told, repo);
};

export const commitOf = ({ scene }: Told, name: StepWord): Commit => {
  const commit = scene.commits.get(name);
  if (commit === undefined) throw new Error(`no step has made the commit ${name} yet`);
  return commit;
};
/** What a scenario calls a commit. */
export const nameOf = ({ scene }: Told, commit: Commit): StepWord =>
  [...scene.commits].find(([, each]) => each === commit)?.[0] ?? commit;
