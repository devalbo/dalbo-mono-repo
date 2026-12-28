/** From bfg-mono-repo's tooling/scripts/tests/lint/plugins/unwritablePlugin.test.ts at 7ce6e0de0. */
import { noThrow, throwFailsLoudly } from "#src/plugins/unwritablePlugin.ts";
import type { SourceText } from "#src/plugins/syntax.ts";
import { type Allowed, named, problemWith, type Refused } from "#tests/helpers/problemWith.ts";
import { describe, expect, it } from "vitest";

/**
 * The "unwritable" lint rules (src/plugins/unwritablePlugin.ts; slice-023's plan, Design 3), through
 * oxlint's own `RuleTester`: a throw that says why it's there passes, one a `catch` passes on does,
 * and any other is a refusal, to be returned.
 */

const OPTIONS = [{ loud: ["StoreLocked"] }];

const passes = (name: SourceText, ...code: readonly SourceText[]) => ({
  name,
  code: code.join("\n"),
  options: OPTIONS,
});
const reported = (name: SourceText, line: 1 | 2 | 3 | 4, ...code: readonly SourceText[]) => ({
  ...passes(name, ...code),
  errors: [{ message: /returned|Fails loudly/u, line }],
});

const LOUD_ERROR = ["// fails loudly: the disk is full", 'throw new Error("full");'];
const LOUD_LOCK = ["// fails loudly: the store's lock", "throw new StoreLocked(1);"];

const NO_THROW_ALLOWED: readonly Allowed[] = [
  passes("making an error, without throwing it", 'export const f = () => new Error("refused");'),
  passes("can't happen, with why", "// can't happen: asked above", 'throw new Error("no");'),
  passes("fails loudly, with why", ...LOUD_ERROR),
  passes("a class on the list, failing loudly", ...LOUD_LOCK),
  passes("above the if it's in", "// can't happen: asked", 'if (x) throw new Error("no");'),
  passes(
    "a why over more than one line, itself indented",
    "if (x) {",
    "  // can't happen: the schema",
    "  // refuses it before this",
    '  throw new Error("no");',
    "}",
  ),
  passes("what's caught, thrown on", "try { f(); } catch (error) {", "  if (x) throw error;", "}"),
];

const NO_THROW_REFUSED: readonly Refused[] = [
  reported("no comment", 2, "if (x) {", '  throw new Error("no");', "}"),
  reported("nothing after the colon", 2, "// can't happen: ", 'throw new Error("no");'),
  reported("a comment of another kind", 2, "// it's odd", 'throw new Error("no");'),
  reported(
    "the why not first in its comment",
    3,
    "// it's odd",
    "// can't happen: asked",
    'throw new Error("no");',
  ),
  reported("a blank line between", 3, "// can't happen: asked", "", 'throw new Error("no");'),
  reported("a class of its own", 2, "// can't happen: asked", 'throw new Refused("no");'),
  reported("one failing loudly, not on the list", 2, "// fails loudly: git", "throw new Slow();"),
  reported(
    "a class on the list that can't happen",
    2,
    "// can't happen: x",
    "throw new StoreLocked();",
  ),
  reported("a wrap", 2, "try { f(); } catch (error) {", "  throw new CommitFailed(error);", "}"),
  reported("a value held", 2, "// can't happen: asked", "throw refused;"),
  reported("a value's part", 2, "// can't happen: asked", "throw thrown.error;"),
  reported("a class by its path", 2, "// can't happen: asked", 'throw new errors.Error("no");'),
  reported(
    "another name than the catch's",
    2,
    "try { f(); } catch (error) {",
    "  throw other;",
    "}",
  ),
  reported("a catch with no name for it", 2, "try { f(); } catch {", "  throw other;", "}"),
  reported(
    "what's caught, thrown later by a function",
    2,
    "try { f(); } catch (error) {",
    "  later(() => { throw error; });",
    "}",
  ),
  {
    name: "a class on no list, no options given",
    code: LOUD_LOCK.join("\n"),
    errors: [{ message: /returned/u, line: 2 }],
  },
];

describe("no-throw", () => {
  it.each(named(NO_THROW_ALLOWED))("lets by: %s", (_name, each) => {
    // Act
    const problem = problemWith(noThrow, each);

    // Assert
    expect(problem).toBeNull();
  });

  it.each(named(NO_THROW_REFUSED))("refuses: %s", (_name, each) => {
    // Act
    const problem = problemWith(noThrow, each);

    // Assert
    expect(problem).toBeNull();
  });
});

const THROW_FAILS_LOUDLY_ALLOWED: readonly Allowed[] = [
  passes("can't happen", "// can't happen: asked above", 'throw new Error("no");'),
  passes("a refusal, no-throw's to report", 'throw new Error("no");'),
];

const THROW_FAILS_LOUDLY_REFUSED: readonly Refused[] = [
  reported("the world outside failing", 2, ...LOUD_ERROR),
  reported("a class on the list", 2, ...LOUD_LOCK),
];

describe("throw-fails-loudly", () => {
  it.each(named(THROW_FAILS_LOUDLY_ALLOWED))("lets by: %s", (_name, each) => {
    // Act
    const problem = problemWith(throwFailsLoudly, each);

    // Assert
    expect(problem).toBeNull();
  });

  it.each(named(THROW_FAILS_LOUDLY_REFUSED))("refuses: %s", (_name, each) => {
    // Act
    const problem = problemWith(throwFailsLoudly, each);

    // Assert
    expect(problem).toBeNull();
  });
});
