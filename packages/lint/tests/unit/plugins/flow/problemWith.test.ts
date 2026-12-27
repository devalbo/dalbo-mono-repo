import { describe, expect, it } from "vitest";
import { type Allowed, problemWith, type Refused } from "#tests/helpers/problemWith.ts";
import { defineRule } from "@oxlint/plugins";

/** That what a rule's test goes by, `problemWith`, says what's wrong, and says nothing where nothing is (slice-023j). */

/** Refuses each `debugger`. */
const noDebugger = defineRule({
  create: (context) => ({
    DebuggerStatement: (node) => {
      context.report({ node, message: "a debugger" });
    },
  }),
});
const failing = defineRule({
  create: () => ({
    DebuggerStatement: () => {
      throw new Error("the rule itself failed");
    },
  }),
});

/** Refuses each `debugger`, in the words its options give. */
const byOption = defineRule({
  meta: { schema: false },
  create: (context) => ({
    DebuggerStatement: (node) => {
      context.report({ node, message: `a debugger, by ${JSON.stringify(context.options)}` });
    },
  }),
});

const IN_JSX: Allowed = { name: "JSX", code: "const a = <b />;", jsx: true };
const ONE: Refused = {
  name: "one",
  code: "debugger;",
  errors: [{ message: "a debugger", line: 1 }],
};

describe("a rule that does as the case says", () => {
  it.each([
    { what: "code let by", each: { name: "let by", code: "const a = 1;" } },
    { what: "code refused", each: ONE },
    { what: "code with JSX in it", each: IN_JSX },
    { what: "JSX by its file", each: { name: "JSX", code: "const a = <b />;", filename: "a.tsx" } },
  ])("has no problem: $what", ({ each }) => {
    // Act
    const problem = problemWith(noDebugger, each);

    // Assert
    expect(problem).toBeNull();
  });
});

describe("a rule that doesn't", () => {
  it.each([
    {
      what: "a find where there's to be none",
      each: { name: "let by", code: "debugger;" },
      says: /no errors/u,
    },
    { what: "none where there's to be one", each: { ...ONE, code: "f();" }, says: /1 error/u },
    { what: "one too many", each: { ...ONE, code: "debugger; debugger;" }, says: /1 error/u },
    { what: "other words", each: { ...ONE, errors: [{ message: "a spy" }] }, says: /a spy/u },
    {
      what: "another line",
      each: { ...ONE, code: "\ndebugger;" },
      says: /location/u,
    },
    {
      what: "code that doesn't parse",
      each: { name: "let by", code: "const = ;" },
      says: /pars/iu,
    },
  ])("has what's wrong said: $what", ({ each, says }) => {
    // Act
    const problem = problemWith(noDebugger, each);

    // Assert
    expect(problem?.message).toMatch(says);
  });

  it("has its own failure said, where it throws", () => {
    // Act
    const problem = problemWith(failing, ONE);

    // Assert
    expect(problem?.message).toMatch(/the rule itself failed/u);
  });
  it("has JSX said, where nothing says there's any", () => {
    // Act
    const problem = problemWith(noDebugger, { name: "JSX", code: "const a = <b />;" });

    // Assert
    expect(problem?.message).toMatch(/pars/iu);
  });
});

describe("a rule with options", () => {
  it("is given the case's", () => {
    // Act
    const problem = problemWith(byOption, {
      ...ONE,
      options: [{ loud: ["StoreLocked"] }],
      errors: [{ message: 'a debugger, by [{"loud":["StoreLocked"]}]' }],
    });

    // Assert
    expect(problem).toBeNull();
  });
});
