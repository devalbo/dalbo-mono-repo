/** From bfg-mono-repo's packages/testing/game-testing/tests/lint/componentProps.test.ts at 7ce6e0de0. */
import { noBareClosedName } from "#src/plugins/closedSets/closedSetsNames.ts";
import { type Allowed, named, problemWith, type Refused } from "#tests/helpers/problemWith.ts";
import { describe, expect, it } from "vitest";

/**
 * no-bare-closed-name on a component's props (src/plugins/closedSetsNames.ts): the prose tier covers
 * data and schemas, not the words a developer writes into a component's props, while a closed set's
 * name there is still held (the user, 2026-10-31).
 */

const COMPONENT = "Field.tsx";

const ALLOWED: readonly Allowed[] = [
  {
    name: "a label in a Props interface",
    filename: COMPONENT,
    code: "interface FieldProps { label: string; }",
  },
  {
    name: "a label in a Props type",
    filename: COMPONENT,
    code: "type FieldProps = { label: string };",
  },
  {
    name: "a label in a component's own parameter type",
    filename: COMPONENT,
    code: "export function Field({ label }: { label: string }) { return label; }",
  },
  {
    name: "a label in an arrow component's parameter type",
    filename: COMPONENT,
    code: "export const Field = ({ label }: { label: string }) => label;",
  },
];

const REFUSED: readonly Refused[] = [
  {
    name: "a closed set's name in a Props interface",
    filename: COMPONENT,
    code: "interface FieldProps { kind: string; }",
    errors: [{ message: /names a closed set/u }],
  },
  {
    name: "a label in data, not props",
    filename: COMPONENT,
    code: "interface FieldButton { label: string; }",
    errors: [{ message: /is prose/u }],
  },
  {
    name: "a label in a Props interface outside a component file",
    filename: "field.ts",
    code: "interface FieldProps { label: string; }",
    errors: [{ message: /is prose/u }],
  },
  {
    name: "a label in a lower-case function's parameter type",
    filename: COMPONENT,
    code: "export function field({ label }: { label: string }) { return label; }",
    errors: [{ message: /is prose/u }],
  },
  {
    name: "a label in a second parameter's type",
    filename: COMPONENT,
    code: "export function Field(a: number, b: { label: string }) { return b; }",
    errors: [{ message: /is prose/u }],
  },
  {
    name: "a label in a component's return type",
    filename: COMPONENT,
    code: "export function Field(): { label: string } { return { label: 'x' }; }",
    errors: [{ message: /is prose/u }],
  },
  {
    name: "a label in an anonymous function's parameter type",
    filename: COMPONENT,
    code: "export default function ({ label }: { label: string }) { return label; }",
    errors: [{ message: /is prose/u }],
  },
  {
    name: "a label in an arrow given to a destructuring",
    filename: COMPONENT,
    code: "const { length } = ({ label }: { label: string }) => label;",
    errors: [{ message: /is prose/u }],
  },
  {
    name: "a label in an anonymous arrow's parameter type",
    filename: COMPONENT,
    code: "export default ({ label }: { label: string }) => label;",
    errors: [{ message: /is prose/u }],
  },
];

describe("no-bare-closed-name, on a component's props", () => {
  it.each(named(ALLOWED))("lets by: %s", (_name, each) => {
    // Act
    const problem = problemWith(noBareClosedName, each);

    // Assert
    expect(problem).toBeNull();
  });

  it.each(named(REFUSED))("refuses: %s", (_name, each) => {
    // Act
    const problem = problemWith(noBareClosedName, each);

    // Assert
    expect(problem).toBeNull();
  });
});
