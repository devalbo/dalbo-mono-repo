import { shownWords, type ShownWords } from "dalbo-brands";
import { describe, expect, it } from "vitest";
import { CATALOG } from "#src/catalog/catalog.ts";
import { catalogLineSchema } from "#src/catalog/schema.ts";

/**
 * Every command that writes the stores has an answer to "what if it was stopped, and is typed again?" (slice-062g, Design 8): it makes a new
 * thing each time, `makesANewOne` in its catalog entry, or why it needn't be stopped is here.
 */

const NEEDNT_BE_STOPPED: Readonly<Record<PropertyKey, ShownWords>> = {
  "slice assign": shownWords("a row more, that says the same owner"),
  "slice set": shownWords("it says that it's so already, or a row more says the same"),
  "slice start": shownWords("it's matched with the start that's kept, and goes on from it"),
  label: shownWords("it says that it's so already"),
  poll: shownWords("the marks are the same"),
  "sliks rx": shownWords("the marks are the same"),
  cmd: shownWords("the lines do run twice, and two runs are what's kept"),
  "facts copy": shownWords("what's there is found there"),
  "facts import": shownWords("what's there is found there"),
  "facts migrate": shownWords("what's there is found there"),
  init: shownWords("what's there is found there"),
};

const STORES = catalogLineSchema.parse("the repo's stores");
const writing = CATALOG.commands.filter(({ writes }) => writes.includes(STORES));

describe("a command that writes the stores", () => {
  it("has an answer to being typed again", () => {
    // Act
    const unanswered = writing
      .filter(({ makesANewOne }) => makesANewOne === undefined)
      .map(({ id }) => id);

    // Assert
    expect(unanswered.toSorted()).toStrictEqual(Object.keys(NEEDNT_BE_STOPPED).toSorted());
  });
});
