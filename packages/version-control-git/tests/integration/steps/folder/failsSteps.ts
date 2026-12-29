import { EVERYWHERE } from "dalbo-version-control";
import { Given, When } from "quickpickle";
import { cameOf } from "#tests/helpers/real/asked/attempts.ts";
import { came, first } from "#tests/helpers/real/asked/keeps.ts";
import { begun } from "#tests/helpers/real/made/folders.ts";
import { spoilsList } from "#tests/helpers/real/made/wrong.ts";
import { writes } from "#tests/helpers/real/repo.ts";
import { asksOf, repoCalled, repoOf, type Told } from "#tests/helpers/real/scene.ts";
import { pathOf, type StepWord } from "#tests/helpers/real/words.ts";

/** What can't be answered of a folder (slice-066). */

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
    const since = first.get(told);
    const all = await Promise.all([
      cameOf(folder.files(cwd)),
      cameOf(folder.keeps(cwd, FILE)),
      cameOf(folder.changed(cwd, EVERYWHERE)),
      cameOf(changedSince(cwd, since)),
    ]);
    came.set(told, all);
  },
);
When(
  /^I ask "plain" for its commit, its files, whether one is kept, what's changed, and whether it's settled$/u,
  async (told: Told) => {
    const [{ folder }, { folder: cwd }] = [asksOf(told), repoCalled(told, "plain")];
    const all = await Promise.all([
      cameOf(folder.at(cwd)),
      cameOf(folder.files(cwd)),
      cameOf(folder.keeps(cwd, FILE)),
      cameOf(folder.changed(cwd, EVERYWHERE)),
      cameOf(folder.unsettled(cwd)),
    ]);
    came.set(told, [...came.get(told), ...all]);
  },
);
