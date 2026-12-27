/** From bfg-mono-repo's packages/testing/game-testing/tests/lint/closedSetsPlugin.test.ts at 7ce6e0de0. */
import { noBareClosedName, noBareNumericName } from "#src/plugins/closedSets/closedSetsNames.ts";
import { tester } from "#tests/helpers/ruleTester.ts";

/** The closed-set rules that read a field's name and its type (src/plugins/closedSets/closedSetsNames.ts). */

tester.run("no-bare-closed-name", noBareClosedName, {
  valid: [
    { name: "a typed kind", code: 'type T = { kind: "a" | "b" };' },
    { name: "free text under a closed name", code: "type T = { why: FreeText };" },
    { name: "a string under another name", code: "function f(note: string): void {}" },
    { name: "an unannotated parameter", code: "const f = (kind) => kind;" },
    { name: "a computed property", code: 'type T = { ["kind"]: string };' },
    { name: "a name that only ends like a closed one", code: "type T = { prototype: string };" },
    { name: "a typed kind that may be null", code: 'type T = { kind: "a" | "b" | null };' },
    { name: "a list of a typed kind", code: "type T = { kind: readonly Kind[] };" },
    { name: "a generic of something else", code: "type T = { kind: Promise<string> };" },
  ],
  invalid: [
    {
      name: "prose left a bare string",
      code: "type Dispute = { reason: string };",
      errors: [{ message: /`reason` is prose/u }],
    },
    {
      name: "a closed name the old list missed",
      code: "function f(stage: string): void {}",
      errors: [{ message: /`stage` names a closed set/u }],
    },
    {
      name: "a camelCase id",
      code: "type T = { writerId: string };",
      errors: [{ message: /`writerId` names a closed set/u }],
    },
    {
      name: "a closed name that may be null",
      code: "type T = { kind: string | null };",
      errors: [{ message: /`kind` names a closed set/u }],
    },
    {
      name: "an optional closed name",
      code: "type T = { code?: string | undefined };",
      errors: [{ message: /`code` names a closed set/u }],
    },
    {
      name: "a list under a closed name",
      code: "type T = { kind: readonly string[] };",
      errors: [{ message: /`kind` names a closed set/u }],
    },
    {
      name: "an Array under a closed name",
      code: "function f(seat: Array<string>): void {}",
      errors: [{ message: /`seat` names a closed set/u }],
    },
    {
      name: "a ReadonlyArray under prose",
      code: "type T = { why: ReadonlyArray<string> };",
      errors: [{ message: /`why` is prose/u }],
    },
    {
      name: "a property",
      code: "interface Seen { hash: string }",
      errors: [{ message: /`hash` names a closed set/u }],
    },
    {
      name: "a parameter",
      code: "function f(seat: string): void {}",
      errors: [{ message: /`seat` names a closed set/u }],
    },
  ],
});

tester.run("no-bare-numeric-name", noBareNumericName, {
  valid: [
    { name: "a log place", code: "type T = { n: LogPlace };" },
    { name: "a count under another name", code: "type T = { turns: number };" },
    {
      name: "a version that may be unpublished",
      code: "type T = { version: RoomVersion | null };",
    },
    { name: "a string under a numeric name", code: "type T = { at: string };" },
    { name: "a computed property", code: 'type T = { ["n"]: number };' },
  ],
  invalid: [
    {
      name: "a bare place",
      code: "type T = { n: number };",
      errors: [{ message: /`n` is a place, version or seq/u }],
    },
    {
      name: "a bare version parameter",
      code: "function f(version: number): void {}",
      errors: [{ message: /`version` is a place, version or seq/u }],
    },
    {
      name: "a list of bare seqs",
      code: "type T = { seq: readonly number[] };",
      errors: [{ message: /`seq` is a place, version or seq/u }],
    },
  ],
});
