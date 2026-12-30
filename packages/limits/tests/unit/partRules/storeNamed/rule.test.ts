import { parseSync, Visitor } from "vite";
import { describe, expect, it } from "vitest";
import { storeNamed } from "#src/partRules/storeNamed/rule.ts";
import type { Words } from "#tests/helpers/written.ts";
import {
  type Asking,
  BY_ITS_ROOT,
  BY_JSONL_FS,
  BY_KEY,
  BY_OPENING,
  BY_VALUE,
  NO_ASKING,
} from "./ways.ts";

/** The rule itself, in this process, where coverage sees it (slice-062e): found.test.ts has the lint run it. */

const saidOf = (text: Words) => {
  const said: Words[] = [];
  const rule = storeNamed.create({
    report: ({ message }) => {
      said.push(message);
    },
  });
  new Visitor(rule).visit(parseSync("a.ts", text).program);
  return said;
};

/** Ways its builder thought of, with what each is said to be. */
const MORE: readonly (readonly [text: Words, said: readonly Words[]])[] = [
  ["class A { sqlite = 1; }", ["key: sqlite"]],
  ["class A { evolu() {} }", ["key: evolu"]],
  ["interface A { parity(): B }", ["key: parity"]],
  ['const a = { ["trio"]: 1 };', ["key: trio"]],
  ["const a = b[`sqlite`];", ["key: sqlite"]],
  ["const a = b[sqlite];", []],
  ["const a = b[1];", []],
  ['import { "openJson" as a } from "#src/a.ts";', ["opens: openJson"]],
  ['export { "jsonRootOf" as a } from "#src/a.ts";', ["json-root: jsonRootOf"]],
  ['const a = "openJson";', []],
];

describe("the rule of a store's name", () => {
  it.each<Asking>([
    ...BY_VALUE,
    ...BY_JSONL_FS,
    ...BY_KEY,
    ...BY_OPENING,
    ...BY_ITS_ROOT,
    ...NO_ASKING,
  ])("says as much of %s as it asks", (text, times) => {
    // Act, Assert
    expect(saidOf(text)).toHaveLength(times);
  });

  it.each(MORE)("says what each naming is, of %s", (text, said) => {
    // Act, Assert
    expect(saidOf(text)).toStrictEqual(said);
  });
});
