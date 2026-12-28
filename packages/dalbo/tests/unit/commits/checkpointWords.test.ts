import type { Said } from "dalbo-brands";
import { CHECKPOINT_SENTENCES } from "#tests/helpers/across/checkpointSentences.ts";
import { describe, expect, it } from "vitest";
import { COMMITTED_LINE, RENDERED_LINE } from "../../../src/commits/checkpointWords.contract.ts";

import {
  checkpointPathSchema,
  checkpointSubjectSchema,
} from "../../../src/commits/checkpoint.contract.ts";

/** slice-033b's contract's words: each read into data, and said again the same. */
const said = <Data>(one: Said<Data>, words: Parameters<typeof one.read>[0]) => ({
  words,
  again: () => one.say(one.read(words)),
});

const SAID = [
  said(CHECKPOINT_SENTENCES.branch, "the records are on no branch"),
  said(CHECKPOINT_SENTENCES.branch, "the records are on main"),
  said(CHECKPOINT_SENTENCES.merging, "the records have a merge under way"),
  said(CHECKPOINT_SENTENCES.file, "docs/a.md has been staged by hand"),
  said(CHECKPOINT_SENTENCES.busy, "another git is using the records"),
  said(CHECKPOINT_SENTENCES.hook, 'the hook refuses every commit, saying "no body"'),
  said(CHECKPOINT_SENTENCES.between, "docs/a.md is staged by hand as the checkpoint commits"),
  said(CHECKPOINT_SENTENCES.made, 'one commit is made, "slice-033 records: the plan"'),
  said(CHECKPOINT_SENTENCES.notMade, "no commit is made"),
  said(CHECKPOINT_SENTENCES.inCommit, "the commit hasn't docs/a.md"),
  said(CHECKPOINT_SENTENCES.inCommit, "the commit has docs/a file.md"),
  said(CHECKPOINT_SENTENCES.added, "slice-002 is added as the checkpoint commits"),
  said(
    CHECKPOINT_SENTENCES.heldPartway,
    'I run "records checkpoint --subject one" while a write is held partway',
  ),
  said(CHECKPOINT_SENTENCES.holds, "the commit holds slice-002"),
  said(CHECKPOINT_SENTENCES.holdsNothing, "the commit holds nothing of slice-002"),
  said(CHECKPOINT_SENTENCES.whole, "every log and every page is in the commit"),
  said(CHECKPOINT_SENTENCES.unstaged, "nothing is staged"),
  said(CHECKPOINT_SENTENCES.stillStaged, "docs/a.md is still staged"),
  said(
    COMMITTED_LINE,
    "dalbo: committed 1a2b3c4d on records, files 212: slice-033 records: the plan",
  ),
  said(RENDERED_LINE, "dalbo: pages rendered again: 1"),
];

describe("slice-033b's words", () => {
  it.each(SAID)("$words", ({ words, again }) => {
    // Act, Assert
    expect(again()).toBe(words);
  });

  it.each(SAID)("$words: taken by one step at most", ({ words }) => {
    // Act
    const takes = Object.values(CHECKPOINT_SENTENCES).filter(({ pattern }) => pattern.test(words));

    // Assert
    expect(takes.length).toBeLessThanOrEqual(1);
  });
});

describe("a checkpoint's path", () => {
  it.each(["docs/a.md", "a file.md", ":(top)x", "*", ".gitignore"])("%s: as it is", (path) => {
    // Act, Assert
    expect(checkpointPathSchema.parse(path)).toBe(path);
  });

  it("a folder's last / dropped", () => {
    // Act, Assert
    expect(checkpointPathSchema.parse("docs/")).toBe("docs");
  });

  it.each(["", ".", "/", "/a", "./a", "a//b", "a/../b", "a/.", ".git/index", "a\nb", "a\0b"])(
    "%j: refused",
    (path) => {
      // Act, Assert
      expect(checkpointPathSchema.safeParse(path).success).toBe(false);
    },
  );
});

describe("a checkpoint's subject", () => {
  it.each(["", "  ", "a\nb", "a\rb", "a\u2028b", "a\u2029b"])("%j: refused", (subject) => {
    // Act, Assert
    expect(checkpointSubjectSchema.safeParse(subject).success).toBe(false);
  });
});
