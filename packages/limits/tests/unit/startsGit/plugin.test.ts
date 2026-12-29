import { parseSync, Visitor } from "vite";
import { describe, expect, it } from "vitest";
import plugin from "#src/startsGit/startsGitPlugin.ts";
import type { Words } from "#tests/helpers/written.ts";
import {
  BY_ANY_PROGRAM,
  BY_ITS_FILES,
  BY_ITS_PACKAGE,
  BY_KEY,
  BY_NAME,
  GIVEN_ON,
  NOT_GIT,
} from "./ways.ts";

/** The rule itself, in this process, where coverage sees it (slice-066): found.test.ts has the lint run it. */

const saidOf = (text: Words) => {
  const said: Words[] = [];
  const rule = plugin.rules["starts-git"].create({
    report: ({ message }) => {
      said.push(message);
    },
  });
  new Visitor(rule).visit(parseSync("a.ts", text).program);
  return said;
};

describe("the rule", () => {
  it("is found by the name the check looks for", () => {
    // Assert
    expect([plugin.meta.name, Object.keys(plugin.rules)]).toStrictEqual([
      "versions",
      ["starts-git"],
    ]);
  });

  it.each([
    ...BY_NAME,
    ...BY_KEY,
    ...BY_ITS_FILES,
    ...BY_ANY_PROGRAM,
    ...BY_ITS_PACKAGE,
    ...GIVEN_ON,
    ...NOT_GIT,
  ])("says of %s: %j", (text, found) => {
    // Act
    const said = saidOf(text);

    // Assert
    expect(said.toSorted()).toStrictEqual(found.toSorted());
  });
});
