import { Given, When } from "quickpickle";
import { EVERYWHERE } from "dalbo-version-control";
import { cameOfAll } from "#tests/helpers/real/asked/attempts.ts";
import { answered, asksAll, came, first, was } from "#tests/helpers/real/asked/keeps.ts";
import { ofFolder } from "#tests/helpers/real/asked/questions.ts";
import { mergeStopped } from "#tests/helpers/real/made/stopped.ts";
import { asItIs, writtenAgain } from "#tests/helpers/real/made/was.ts";
import { spoilsList } from "#tests/helpers/real/made/wrong.ts";
import { commits, ignores, type Repo, writes } from "#tests/helpers/real/repo.ts";
import { asksOf, begins, repoOf, type Told } from "#tests/helpers/real/scene.ts";
import { pathOf, type StepWord } from "#tests/helpers/real/words.ts";

/** Every question of a folder, asked while the repo is held, of one that's to be left as it was, and of one that can't answer (slice-066). */

/** A repo with something committed, and its first commit remembered. */
const begun = async (told: Told, system: StepWord): Promise<Repo> => {
  const repo = await begins(told, system);
  for (const file of ["changed.txt", "forward.txt"]) writes(repo, file, `${file} as it was\n`);
  const commit = await commits(repo, "the beginning");
  first.set(told, commit);
  return repo;
};
const asksFolder = (told: Told): void => {
  asksAll.set(told, ofFolder(asksOf(told), repoOf(told), first.get(told)));
};

Given(
  /^a (?<system>\w+) repo with a merge stopped in it, a changed file and a new one$/u,
  async (told: Told, system: StepWord) => {
    const repo = await begun(told, system);
    await mergeStopped(repo);
    writes(repo, "changed.txt", "changed\n");
    writes(repo, "new.txt", "new\n");
  },
);
Given(
  /^a (?<system>\w+) repo with a merge stopped in it, a changed file, one put forward to be committed, a new one and an ignored one$/u,
  async (told: Told, system: StepWord) => {
    const repo = await begun(told, system);
    await ignores(repo, "*.log");
    await mergeStopped(repo);
    writes(repo, "forward.txt", "put forward\n");
    await repo.git("add", "forward.txt");
    writes(repo, "changed.txt", "changed\n");
    writes(repo, "new.txt", "new\n");
    writes(repo, "noise.log", "noise\n");
  },
);
Given(
  /^each file of the folder has been written again with the same words, so that its time is new and nothing else$/u,
  (told: Told) => {
    writtenAgain(repoOf(told));
  },
);
Given(/^I've asked it each question there is about a folder: .+$/u, async (told: Told) => {
  asksFolder(told);
  answered.set(told, await asksAll.get(told)());
});
When(/^I ask it each question there is about a folder: .+$/u, async (told: Told) => {
  asksFolder(told);
  was.set(told, await asItIs(repoOf(told)));
  answered.set(told, await asksAll.get(told)());
});

Given(
  /^a (?<system>\w+) repo with a changed file and a new one, whose own list of what it keeps has been overwritten with "(?<text>[^"]+)"$/u,
  async (told: Told, system: StepWord, text: StepWord) => {
    const repo = await begun(told, system);
    writes(repo, "changed.txt", "changed\n");
    writes(repo, "new.txt", "new\n");
    await spoilsList(repo, text);
  },
);
const FILE = pathOf("changed.txt");
When(
  "I ask the repo for its files, whether one is kept, what's changed, and what's changed since its first commit",
  async (told: Told) => {
    const [{ folder, changedSince }, { folder: cwd }] = [asksOf(told), repoOf(told)];
    const all = await cameOfAll([
      folder.files(cwd),
      folder.keeps(cwd, FILE),
      folder.changed(cwd, EVERYWHERE),
      changedSince(cwd, first.get(told)),
    ]);
    came.set(told, all);
  },
);
When(
  /^I ask "plain" for its commit, its files, whether one is kept, what's changed, and whether it's settled$/u,
  async (told: Told) => {
    const [{ folder }, { folder: cwd }] = [asksOf(told), repoOf(told, "plain")];
    const all = await cameOfAll([
      folder.at(cwd),
      folder.files(cwd),
      folder.keeps(cwd, FILE),
      folder.changed(cwd, EVERYWHERE),
      folder.unsettled(cwd),
    ]);
    came.set(told, [...came.get(told), ...all]);
  },
);
