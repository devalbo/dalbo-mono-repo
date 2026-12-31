import type { Commit } from "dalbo-facts";
import type { AnswerAt } from "dalbo-version-control";
import { valueOf } from "dalbo-version-control/shared-test";
import { QuickPickleWorld } from "quickpickle";
import type { Asks } from "./asks.ts";
import { newPlace, type Place } from "./place.ts";
import { commits, newRepoOn, type Repo } from "./repo.ts";
import { systemCalled } from "./systems.ts";
import type { StepWord } from "./words.ts";

/** A scenario of version control: its throwaway place, its repos and commits by the names it gives them, and what it was told (slice-066). */

/** One thing of a scenario's, put there by a step and read by a later one. */
export interface Kept<T> {
  readonly set: (told: Told, it: T) => void;
  /** What comes of something asked, once it has come. */
  readonly from: (told: Told, asked: Promise<T>) => Promise<void>;
  /** The same, of a question to version control: one it can't answer fails the step, in its words. */
  readonly answeredBy: (told: Told, asked: Promise<AnswerAt<T>>) => Promise<void>;
  readonly get: (told: Told) => T;
}
export const kept = <T>(what: StepWord): Kept<T> => {
  const by = new WeakMap<Scene, { readonly it: T }>();
  const set: Kept<T>["set"] = ({ scene }, it) => {
    by.set(scene, { it });
  };
  return {
    set,
    from: async (told, asked) => {
      const it = await asked;
      set(told, it);
    },
    answeredBy: async (told, asked) => {
      const it = await valueOf(asked);
      set(told, it);
    },
    get: ({ scene }) => {
      const has = by.get(scene);
      if (has === undefined) throw new Error(`no step has given ${what} yet`);
      return has.it;
    },
  };
};

/** Things by the names a scenario gives them, in the order they came. */
export interface Named<T> {
  readonly put: (name: StepWord, it: T) => void;
  readonly get: (name: StepWord) => T;
  readonly all: () => readonly (readonly [StepWord, T])[];
}
const named = <T>(): Named<T> => {
  const by = new Map<StepWord, T>();
  return {
    put: (name, it) => {
      by.set(name, it);
    },
    get: (name) => {
      const it = by.get(name);
      if (it === undefined) throw new Error(`no step has made ${name} yet`);
      return it;
    },
    all: () => [...by],
  };
};
export interface Scene {
  readonly place: Place;
  readonly repos: Named<Repo>;
  readonly commits: Named<Commit>;
}
/** As much of the world as a step is given. */
export interface Told {
  readonly scene: Scene;
}
export class VersionsWorld extends QuickPickleWorld {
  readonly scene: Scene = { place: newPlace(), repos: named(), commits: named() };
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
/** Remembers a repo by its name. */
export const remembers = ({ scene }: Told, name: StepWord, repo: Repo): Repo => {
  scene.repos.put(name, repo);
  return repo;
};
export const repoCalled = ({ scene }: Told, name: StepWord): Repo => scene.repos.get(name);
/** The one there is. */
export const repoOf = (told: Told): Repo => repoCalled(told, THE_REPO);
/** The scenario's system, and a new repo of it on a branch. */
export const beginsOn = async (told: Told, system: StepWord, branch: StepWord): Promise<Repo> => {
  isOf(told, system);
  const repo = await newRepoOn(told.scene.place, THE_REPO, branch);
  return remembers(told, THE_REPO, repo);
};
export const begins = (told: Told, system: StepWord): Promise<Repo> =>
  beginsOn(told, system, "main");

export const commitOf = ({ scene }: Told, name: StepWord): Commit => scene.commits.get(name);
/** All in the folder committed, the commit remembered by its name, which it says too. */
export const commitsAs = async (told: Told, repo: Repo, name: StepWord): Promise<void> => {
  const commit = await commits(repo, name);
  told.scene.commits.put(name, commit);
};
/** What a scenario calls a commit. */
export const nameOf = ({ scene }: Told, commit: Commit): StepWord =>
  scene.commits.all().find(([, each]) => each === commit)?.[0] ?? commit;
