import { object, option, string } from "@optique/core";
import { describe, expect, it } from "vitest";
import { safe } from "../../../src/recording/marks.ts";
import { FACTS_MIGRATE } from "../../../src/cli/factsCli.ts";
import { SLICE_ADD, SLICE_SET, SLICE_START } from "../../../src/cli/sliceCli.ts";
import { quoted, resolvedOf, splitWords, typedOf, WITHHELD } from "../../../src/recording/typed.ts";

describe("what's kept of what was typed (slice-013a, Design 2, chosen 4 and 7)", () => {
  it("keeps the words as typed, after dalbo, quoting what needs it", () => {
    expect(typedOf(["slice", "add", "--name", "the JSON store", "--author", "cl-vk7"])).toBe(
      'dalbo slice add --name "the JSON store" --author cl-vk7',
    );
    expect(quoted('say "hi"')).toBe('"say \\"hi\\""');
    expect(quoted("")).toBe('""');
  });

  it("withholds --relay's value, after it or in --relay=", () => {
    expect(typedOf(["slices", "--relay", "ws://secret:4398"])).toBe(
      `dalbo slices --relay ${WITHHELD}`,
    );
    expect(typedOf(["slices", "--relay=ws://secret:4398"])).toBe(
      `dalbo slices --relay=${WITHHELD}`,
    );
    expect(typedOf(["slices", "--author=cl-vk7"])).toBe("dalbo slices --author=cl-vk7");
  });

  it("resolves to the name, its positionals, then each option given in declared order", () => {
    const words = ["--note", "on it", "--author", "cl-vk7", "slice-001", "--state=building"];
    expect(resolvedOf(SLICE_SET.name, words, SLICE_SET.options)).toBe(
      'dalbo slice set slice-001 --state building --note "on it" --author cl-vk7',
    );
    const relayed = ["--relay", "ws://secret:4398", "--name", "x"];
    expect(resolvedOf(SLICE_ADD.name, relayed, SLICE_ADD.options)).toBe(
      `dalbo slice add --name x --relay ${WITHHELD}`,
    );
    const start = ["--title", "the store", "slice-004", "--onto", "main"];
    expect(resolvedOf(SLICE_START.name, start, SLICE_START.options)).toBe(
      'dalbo slice start slice-004 --onto main --title "the store"',
    );
    const flagged = object({ dry: safe(option("--dry-x")), at: safe(option("--at-x", string())) });
    expect(resolvedOf(FACTS_MIGRATE.name, ["--at-x=a=b", "--dry-x", "--not-its-x"], flagged)).toBe(
      "dalbo facts migrate --dry-x --at-x a=b",
    );
    expect(resolvedOf(FACTS_MIGRATE.name, ["--at-x"], flagged)).toBe(
      'dalbo facts migrate --at-x ""',
    );
  });
});

describe("a command line's words (slice-013a, chosen 7)", () => {
  it("splits a line into words, and refuses a quote left open", () => {
    expect(splitWords(`a "b c" 'd e' "say \\"hi\\"" $x *  ~`)).toEqual([
      "a",
      "b c",
      "d e",
      'say "hi"',
      "$x",
      "*",
      "~",
    ]);
    expect(splitWords('""')).toEqual([""]);
    expect(splitWords(" a  b ")).toEqual(["a", "b"]);
    expect(splitWords('a "open')).toBeNull();
  });
});
