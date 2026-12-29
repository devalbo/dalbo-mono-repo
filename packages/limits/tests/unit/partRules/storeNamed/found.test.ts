import { PROGRAM_LIMIT_MS } from "dalbo-vitest-preset";
import { describe, expect, it, vi } from "vitest";
import { A, asWritten, foundOnEach, namedIn, naming } from "./given.ts";
import { BY_ITS_ROOT, BY_JSONL_FS, BY_KEY, BY_OPENING, BY_VALUE, NO_ASKING } from "./ways.ts";

/** What the real lint finds of a store's name (slice-062e, Design 6). By cl-vk7, from the plan and the contract, before the code was read. */

vi.setConfig({ testTimeout: PROGRAM_LIMIT_MS });

describe("a store's name in the code", () => {
  it("is found as a value, in code and in a type", () => {
    // Act, Assert
    expect(foundOnEach(BY_VALUE)).toStrictEqual(asWritten(BY_VALUE, "value"));
  });

  it("is found by JSONL_FS, used or only imported, once for each place", () => {
    // Act, Assert
    expect(foundOnEach(BY_JSONL_FS)).toStrictEqual(asWritten(BY_JSONL_FS, "value"));
  });

  it("is found as a key, written or read", () => {
    // Act, Assert
    expect(foundOnEach(BY_KEY)).toStrictEqual(asWritten(BY_KEY, "key"));
  });
});

describe("a store asked for with no name written", () => {
  it("is found by a port that opens one, called, handed on or imported", () => {
    // Act, Assert
    expect(foundOnEach(BY_OPENING)).toStrictEqual(asWritten(BY_OPENING, "opens"));
  });

  it("is found by the JSON store's root", () => {
    // Act, Assert
    expect(foundOnEach(BY_ITS_ROOT)).toStrictEqual(asWritten(BY_ITS_ROOT, "json-root"));
  });
});

describe("what's no asking", () => {
  it("is let be: a longer text, a comment, and what's asked of the store", () => {
    // Act, Assert
    expect(foundOnEach(NO_ASKING)).toStrictEqual(asWritten(NO_ASKING, "value"));
  });
});

describe("where it's found", () => {
  it("is the line it's on, and the word as it's written", () => {
    // Arrange
    const text = ["// the first", "const a = 1;", 'if (store === "sqlite") a();', ""].join("\n");

    // Act, Assert
    expect(namedIn({ [A]: text })).toStrictEqual([naming(A, 3, "value")]);
  });
});
