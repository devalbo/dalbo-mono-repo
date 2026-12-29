import { Given, When } from "quickpickle";
import { answered, asksAll, first, was } from "#tests/helpers/real/asked/keeps.ts";
import { ofFolder } from "#tests/helpers/real/asked/questions.ts";
import { begun, ignoresOne } from "#tests/helpers/real/made/folders.ts";
import { mergeStopped } from "#tests/helpers/real/made/stopped.ts";
import { asItIs, writtenAgain } from "#tests/helpers/real/made/was.ts";
import { writes } from "#tests/helpers/real/repo.ts";
import { asksOf, repoOf, type Told } from "#tests/helpers/real/scene.ts";
import type { StepWord } from "#tests/helpers/real/words.ts";

/** Every question of a folder, asked while the repo is held, of one that's to be left as it was, and of one that can't answer (slice-066). */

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
    await ignoresOne(repo);
    await mergeStopped(repo);
    writes(repo, "forward.txt", "put forward\n");
    await repo.git("add", "forward.txt");
    writes(repo, "changed.txt", "changed\n");
    writes(repo, "new.txt", "new\n");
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
  await answered.from(told, asksAll.get(told)());
});
When(/^I ask it each question there is about a folder: .+$/u, async (told: Told) => {
  asksFolder(told);
  await was.from(told, asItIs(repoOf(told)));
  await answered.from(told, asksAll.get(told)());
});
