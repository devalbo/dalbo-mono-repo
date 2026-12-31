import { readdirSync } from "node:fs";
import { join } from "node:path";
import { filePathSchema } from "dalbo-facts";
import { type DocString, Given, setWorldConstructor, Then, When } from "quickpickle";
import { expect } from "vitest";
import {
  type Block,
  blocksIn,
  type Copied,
  copiedSchema,
  headingSchema,
  pageText,
} from "#tests/e2e/running/page.ts";
import { type Person, Stranger, type Told } from "./strangerWorld.ts";

/** The steps of docs/dalbo/features/e2e/ (slice-078). What's typed is the scenario's own words, but for dalbo's address. */

setWorldConstructor(Stranger);

/** What's written under a step: an object of quickpickle's, whose text is what it says as a string. */
type Written = Readonly<Pick<DocString, "toString">>;
const textOf = (written: Written): Copied => copiedSchema.parse(written.toString());

/** A line as it's to be said, `…` standing for whatever may change. */
const linePattern = (line: Copied) => {
  const itself = line.replaceAll(/[\\^$.*+?()[\]{}|/]/gu, String.raw`\$&`);
  return `^${itself.replaceAll("…", ".*")}$`;
};
/** Between two of them, whatever else was said. */
const ANYTHING = String.raw`[^]*?\n`;
/** Each line of `expected` in what was said, in that order. */
const patternOf = (expected: Copied): RegExp => {
  const lines = expected.split("\n").map((line) => linePattern(copiedSchema.parse(line)));
  return new RegExp(lines.join(ANYTHING), "mu");
};

/** Said on the page, under that heading, letter for letter. */
const onThePage = (under: Copied, language: Block["language"], lines: Written): void => {
  const copied = blocksIn(pageText()).filter((block) => block.language === language);
  expect(copied, `INSTALLING.md, under "${under}"`).toContainEqual({
    under: headingSchema.parse(under),
    language,
    lines: textOf(lines),
  });
};

Given(
  "a computer with Node, pnpm and git on it, where I'm signed in to nothing",
  ({ story }: Told) => story.begins(),
);
Given(
  "a project of mine on it: a git repo with a package.json and one commit",
  ({ story }: Told) => {
    const { computer, project, types } = story.deskOf("I");
    const lines = copiedSchema.parse(`git init -q "${project}"
cd "${project}"
echo '{ "name": "theirs", "private": true }' > package.json
echo 'node_modules/' > .gitignore
git add .
git commit -q -m "the first commit"`);
    return types(lines, computer.folder);
  },
);
Given(
  /^I've done all that the page says under "(?<first>[^"]+)", "(?<second>[^"]+)" and "(?<third>[^"]+)"$/u,
  async ({ story }: Told, first: Copied, second: Copied, third: Copied) => {
    const { follows } = story.deskOf("I");
    await follows(headingSchema.parse(first));
    await follows(headingSchema.parse(second));
    await follows(headingSchema.parse(third));
  },
);
Given(
  /^I've done all that the page says under "(?<only>[^"]+)"$/u,
  ({ story }: Told, only: Copied) => story.deskOf("I").follows(headingSchema.parse(only)),
);
Given("dalbo is sent to me as GitHub sends it, an archive with no git in it", ({ story }: Told) =>
  story.isSent(),
);
Given("main has a commit since the one I installed", ({ story }: Told) => story.mainGoesOn());
Given(
  "another computer, Bob's, with a clone of my project and nothing else of mine",
  ({ story }: Told) => {
    const { computer, project, types } = story.sitsDown("Bob");
    const clone = `git clone -q "${story.deskOf("I").project}" "${project}"`;
    return types(copiedSchema.parse(clone), computer.folder);
  },
);

When(
  /^I add to pnpm-workspace\.yaml, by "(?<under>[^"]+)":$/u,
  ({ story }: Told, under: Copied, lines: Written) => {
    onThePage(under, "yaml", lines);
    story.deskOf("I").adds(textOf(lines));
  },
);
const typedBy = (who: Copied): Person => (who === "Bob" ? "Bob" : "I");
When(
  /^(?<who>I|Bob) runs?, by "(?<under>[^"]+)":$/u,
  ({ story }: Told, who: Copied, under: Copied, lines: Written) => {
    onThePage(under, "sh", lines);
    story.forgets();
    return story.deskOf(typedBy(who)).types(textOf(lines));
  },
);
When(/^(?<who>I|Bob) runs?:$/u, ({ story }: Told, who: Copied, lines: Written) => {
  story.forgets();
  return story.deskOf(typedBy(who)).types(textOf(lines));
});
When(/^I run, in the slice's folder, \.\.\/say-hello:$/u, ({ story }: Told, lines: Written) => {
  story.forgets();
  const { computer, types } = story.deskOf("I");
  return types(textOf(lines), filePathSchema.parse(join(computer.folder, "say-hello")));
});

Then("among what it says is:", ({ story }: Told, expected: Written) => {
  expect(story.said()).toMatch(patternOf(textOf(expected)));
});
Then("it says this alone:", ({ story }: Told, expected: Written) => {
  expect(story.said().trimEnd()).toBe(textOf(expected));
});
Then(
  /^dalbo has said it's built from (?<which>the newest commit of main|the commit I installed)$/u,
  ({ story }: Told, which: Copied) => {
    const commit = which === "the commit I installed" ? story.installed() : story.newest();
    expect(story.said()).toMatch(new RegExp(`^dalbo, built \\S+ from .*${commit}`, "mu"));
  },
);
Then(/^(?<who>I|Bob) was asked for no key and no password$/u, ({ story }: Told, who: Copied) => {
  expect(story.deskOf(typedBy(who)).computer.wasAsked()).toBe(false);
});
Then(
  /^(?<folder>node_modules\/dalbo\S*) has these alone.*:$/u,
  ({ story }: Told, folder: Copied, names: Written) => {
    const there = readdirSync(join(story.deskOf("I").project, folder)).toSorted();
    expect(there.join("\n")).toBe(textOf(names));
  },
);
