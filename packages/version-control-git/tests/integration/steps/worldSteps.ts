import type { Commit } from "dalbo-facts";
import { Given, setWorldConstructor, Then, When } from "quickpickle";
import { expect } from "vitest";
import { type Came, notInFull } from "#tests/helpers/real/asked/attempts.ts";
import type { Answers, AsksAll } from "#tests/helpers/real/asked/questions.ts";
import { asItIs, type Was } from "#tests/helpers/real/made/was.ts";
import { isHeldStill, spoilsList, takesHold } from "#tests/helpers/real/made/wrong.ts";
import { plainFolder } from "#tests/helpers/real/repo.ts";
import {
  kept,
  remembers,
  repoOf,
  THE_REPO,
  type Told,
  VersionsWorld,
} from "#tests/helpers/real/scene.ts";
import type { StepWord } from "#tests/helpers/real/words.ts";

/** What every question promises, whichever it is, and the world of them all: its steps are the files in the folders beside this one (slice-066). */

setWorldConstructor(VersionsWorld);

/** The questions a scenario asks, and what they were answered the first time. */
export const asksAll = kept<AsksAll>("questions to ask");
export const answered = kept<Answers>("answers");
/** How the repo was before it was asked. */
export const was = kept<Was>("how the repo was");
/** What came of each thing asked. */
export const came = kept<readonly Came[]>("anything to be refused");
export const first = kept<Commit>("a first commit");

Given(/^a folder "plain" that's in no repo$/u, (told: Told) => {
  remembers(told, plainFolder(told.scene.place, "plain"), "plain");
});

const again = kept<Answers>("the same answers again");
When(
  /^something else takes the hold that the system has for whoever writes, and keeps it, and I ask (?:them all|both) again$/u,
  async (told: Told) => {
    await takesHold(repoOf(told));
    const answers = await asksAll.get(told)();
    again.set(told, answers);
  },
);
Then("each has the answer it had before", (told: Told) => {
  expect(answered.get(told).size).toBeGreaterThan(0);
  expect(again.get(told)).toStrictEqual(answered.get(told));
});
Then("the hold is there still, as it was taken", async (told: Told) => {
  await expect(isHeldStill(repoOf(told))).resolves.toBe(true);
});

/** The parts of how a repo was, each held to how it is now. */
const isAsItWas = async (told: Told, ...parts: readonly (keyof Was)[]): Promise<void> => {
  const now = await asItIs(repoOf(told));
  for (const part of parts) expect(now[part]).toStrictEqual(was.get(told)[part]);
};
Then(/^each file has the bytes and the time it had(?:, and there's no new one)?$/u, (told: Told) =>
  isAsItWas(told, "files"),
);
Then("the same is put forward to be committed as was", (told: Told) => isAsItWas(told, "forward"));
Then("each branch, and each commit it has, is as it was", (told: Told) =>
  isAsItWas(told, "branches", "commits"),
);
Then("each branch is at the commit it was at", (told: Told) => isAsItWas(told, "branches"));
Then(
  "each file has the bytes and the time it had, and the same is put forward to be committed as was",
  (told: Told) => isAsItWas(told, "files", "forward"),
);

const MANY = ["none", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine"];
/** How many a step says were asked; where it doesn't, as many as came. */
const manyIn = (said: StepWord | undefined, asked: readonly Came[]) =>
  said === undefined ? asked.length : MANY.indexOf(said);
Then(
  /^each(?: of the (?<many>\w+))? fails, and says what was asked, how it ended, and the system's own words$/u,
  (told: Told, many: StepWord | undefined) => {
    const all = came.get(told);
    expect(all.length).toBeGreaterThan(0);
    expect(all).toHaveLength(manyIn(many, all));
    expect(notInFull(all)).toStrictEqual([]);
  },
);
Then("none gives an answer", (told: Told) => {
  expect(came.get(told).map(({ is }) => is)).not.toContain("answered");
});

/** The scenario's repo with its own list of what it keeps overwritten. */
export const spoilt = (told: Told, text: StepWord): Promise<void> =>
  spoilsList(repoOf(told, THE_REPO), text);
