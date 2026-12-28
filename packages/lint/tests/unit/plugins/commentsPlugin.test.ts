/** From bfg-mono-repo's tooling/scripts/tests/lint/plugins/commentsPlugin.test.ts at 7ce6e0de0. */
import type { SourceText } from "#src/plugins/syntax.ts";
import { type Allowed, named, problemWith, type Refused } from "#tests/helpers/problemWith.ts";
import { describe, expect, it } from "vitest";
import {
  noDocblockBetweenImports,
  nullableSaidInDocblock,
  timeAsPlainNumber,
} from "#src/plugins/commentsPlugin.ts";

/**
 * The comments plugin (src/plugins/commentsPlugin.ts): a time in milliseconds as a plain number, and a
 * docblock saying what an empty value means on a type that holds one, are refused; each typed, or
 * said by the type, passes. A docblock between two imports, where oxfmt's import sort leaves a
 * file's opening one, is refused; one above every import, or after them, passes.
 */

const HEAD =
  'import type { Milliseconds, EpochMs, Microseconds } from "@brute-force-games/branded-types";\n';

const timeRefused = (name: SourceText, source: SourceText) => ({
  name,
  code: `${HEAD}${source}`,
  errors: [{ message: /A time as a plain number/u }],
});

const TIME_AS_PLAIN_NUMBER_ALLOWED: readonly Allowed[] = [
  {
    name: "a branded duration and a branded instant",
    code: `${HEAD}export const wait = (waitMs: Milliseconds, atMs: EpochMs): number => waitMs + atMs;`,
  },
  {
    name: "a branded time to the microsecond",
    code: `${HEAD}export const f = (latencyUs: Microseconds, waitMicros: Microseconds): number =>\n  latencyUs + waitMicros;`,
  },
  {
    name: "a branded constant",
    code: `${HEAD}declare const ms: (n: number) => Milliseconds;\nexport const BEAT_MS = ms(5000);`,
  },
  {
    name: "a class field not named for a time",
    code: `${HEAD}export class C { count: number = 0; }`,
  },
  {
    name: "a numeric key, which names no time",
    code: `${HEAD}export interface T { readonly 5: number }`,
  },
  {
    name: "a plain number not named for milliseconds",
    code: `${HEAD}export const items: number = 3;\nexport const SEATS = 4;`,
  },
  {
    name: "a computed number in a ms-named constant isn't a bare number",
    code: `${HEAD}declare const a: Milliseconds;\nexport const totalMs = a;`,
  },
];

const TIME_AS_PLAIN_NUMBER_REFUSED: readonly Refused[] = [
  timeRefused(
    "a ms-named parameter typed number",
    "export const f = (delayMs: number): number => delayMs;",
  ),
  timeRefused("`ms` itself typed number", "export const f = (ms: number): number => ms;"),
  timeRefused("a ms-named constant holding a bare number", "export const HEARTBEAT_MS = 5000;"),
  timeRefused("a ms-named constant holding a negated number", "export const OFFSET_MS = -5;"),
  timeRefused("a ms-named variable typed number", "export const waitMs: number = 1;"),
  timeRefused("a ms-named property in a type", "export interface T { readonly medianMs: number }"),
  timeRefused("a ms-named class field", "export class C { delayMs: number = 0; }"),
  timeRefused("a quoted ms-named property", 'export interface T { readonly "delayMs": number }'),
  timeRefused("a quoted ms-named class field", 'export class C { "delayMs": number = 0; }'),
  timeRefused(
    "a us-named parameter typed number",
    "export const f = (latencyUs: number): number => latencyUs;",
  ),
  timeRefused("`us` itself typed number", "export const f = (us: number): number => us;"),
  timeRefused("a Micros-named property", "export interface T { readonly sendMicros: number }"),
  timeRefused("a _US-named constant holding a bare number", "export const JITTER_US = 100;"),
];

describe("time-as-plain-number", () => {
  it.each(named(TIME_AS_PLAIN_NUMBER_ALLOWED))("lets by: %s", (_name, each) => {
    // Act
    const problem = problemWith(timeAsPlainNumber, each);

    // Assert
    expect(problem).toBeNull();
  });

  it.each(named(TIME_AS_PLAIN_NUMBER_REFUSED))("refuses: %s", (_name, each) => {
    // Act
    const problem = problemWith(timeAsPlainNumber, each);

    // Assert
    expect(problem).toBeNull();
  });
});

const nullableRefused = (name: SourceText, source: SourceText) => ({
  name,
  code: source,
  errors: [{ message: /closed result/u }],
});

const NULLABLE_SAID_IN_DOCBLOCK_ALLOWED: readonly Allowed[] = [
  {
    name: "a closed result, its cases named",
    code: "/** The pace, found or not. */\nexport const find = (): { kind: 'found' } | { kind: 'none' } => ({ kind: 'none' });",
  },
  {
    name: "a docblock saying undefined when, on a type without it",
    code: "/** Never undefined, even when empty. */\nexport const f = (): string => '';",
  },
  {
    name: "an empty-holding type whose docblock says nothing of it",
    code: "/** The seat a member holds. */\nexport interface M { seat: string | null }",
  },
  {
    name: "an empty-holding type with no comment at all",
    code: "export const f = (): string | undefined => undefined;",
  },
  {
    name: "a function without a return type, its docblock saying undefined when",
    code: "/** Undefined when there's none. */\nexport function f() { return undefined; }",
  },
  {
    name: "a constant that isn't a function, its docblock saying null if",
    code: "/** Null if it's unset, as below. */\nexport const x = 3;",
  },
  {
    name: "a variable declared without a value, its docblock saying undefined until",
    code: "/** Undefined until it's set. */\nexport let y;",
  },
  {
    name: "a destructured declaration, which declares no one type",
    code: "declare const o: { a: string | null };\n/** Null if unset. */\nexport const { a } = o;",
  },
  {
    name: "a line comment, not a docblock",
    code: "// undefined when there's none\nexport const f = (): string | undefined => undefined;",
  },
];

const NULLABLE_SAID_IN_DOCBLOCK_REFUSED: readonly Refused[] = [
  nullableRefused(
    "an exported arrow function's return",
    "/** The name, or undefined when there's none. */\nexport const f = (): string | undefined => undefined;",
  ),
  nullableRefused(
    "a function declaration's return",
    "/** The name; null if it isn't set. */\nexport function f(): string | null { return null; }",
  ),
  nullableRefused(
    "an interface property",
    "export interface T {\n  /** When it was sent; undefined until it has been. */\n  sentAt: number | undefined;\n}",
  ),
  nullableRefused(
    "a class field",
    "export class C {\n  /** Null when nothing's held. */\n  held: string | null = null;\n}",
  ),
  nullableRefused(
    "a typed variable",
    "/** The reader, undefined if none was made. */\nexport const reader: (() => void) | undefined = undefined;",
  ),
];

describe("nullable-said-in-docblock", () => {
  it.each(named(NULLABLE_SAID_IN_DOCBLOCK_ALLOWED))("lets by: %s", (_name, each) => {
    // Act
    const problem = problemWith(nullableSaidInDocblock, each);

    // Assert
    expect(problem).toBeNull();
  });

  it.each(named(NULLABLE_SAID_IN_DOCBLOCK_REFUSED))("refuses: %s", (_name, each) => {
    // Act
    const problem = problemWith(nullableSaidInDocblock, each);

    // Assert
    expect(problem).toBeNull();
  });
});

const A = 'import { a } from "a";\n';
const B = 'import { b } from "b";\n';
const DOC = "/**\n * What the file holds.\n */\n";

const NO_DOCBLOCK_BETWEEN_IMPORTS_ALLOWED: readonly Allowed[] = [
  { name: "a docblock above every import", code: `${DOC}\n${A}${B}export const c = [a, b];` },
  { name: "a docblock after the imports", code: `${A}${B}\n${DOC}export const c = [a, b];` },
  {
    name: "a line comment on one import, which moves with it",
    code: `${A}// b's own note\n${B}export const c = [a, b];`,
  },
];

const NO_DOCBLOCK_BETWEEN_IMPORTS_REFUSED: readonly Refused[] = [
  {
    name: "a file's docblock the import sort carried below an import",
    code: `${A}${DOC}${B}export const c = [a, b];`,
    errors: [{ message: /A docblock between imports/u }],
  },
  {
    name: "a docblock between type imports",
    code: `import type { A } from "a";\n${DOC}import type { B } from "b";\nexport type C = A | B;`,
    errors: [{ message: /A docblock between imports/u }],
  },
];

describe("no-docblock-between-imports", () => {
  it.each(named(NO_DOCBLOCK_BETWEEN_IMPORTS_ALLOWED))("lets by: %s", (_name, each) => {
    // Act
    const problem = problemWith(noDocblockBetweenImports, each);

    // Assert
    expect(problem).toBeNull();
  });

  it.each(named(NO_DOCBLOCK_BETWEEN_IMPORTS_REFUSED))("refuses: %s", (_name, each) => {
    // Act
    const problem = problemWith(noDocblockBetweenImports, each);

    // Assert
    expect(problem).toBeNull();
  });
});
