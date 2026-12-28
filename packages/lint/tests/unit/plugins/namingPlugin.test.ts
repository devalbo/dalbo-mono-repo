/** From bfg-mono-repo's tooling/scripts/tests/lint/plugins/namingPlugin.test.ts at 7ce6e0de0. */
import { type Allowed, named, problemWith, type Refused } from "#tests/helpers/problemWith.ts";
import { describe, expect, it } from "vitest";
import { noCapitalisedFunction } from "#src/plugins/namingPlugin.ts";

/**
 * no-capitalised-function (src/plugins/namingPlugin.ts): a function's name starts lower-case, unless
 * it's a React component in a .tsx file (its body holds JSX, or the file renders it).
 */

const ALLOWED: readonly Allowed[] = [
  {
    name: "a lower-case function declaration",
    code: "export function checked(): number { return 1; }",
  },
  { name: "a lower-case arrow", code: "export const checked = (): number => 1;" },
  {
    name: "a capitalised value that isn't a function",
    code: "export const LIMIT = 4;\nexport const Words = { a: 'b' };",
  },
  { name: "a capitalised class", code: "export class Clock {}" },
  {
    name: "a destructured binding",
    code: "const { A } = { A: (): number => 1 };\nexport { A };",
  },
  {
    name: "a component whose body holds JSX, in a .tsx file",
    filename: "Card.tsx",
    code: "export function Card(): React.JSX.Element { return <div />; }",
  },
  {
    name: "a component known by the JSX in it alone: not rendered here, and no return type said",
    filename: "Card.tsx",
    code: "export function Card() { return <div />; }",
  },
  {
    name: "an arrow component holding a fragment, in a .tsx file",
    filename: "Card.tsx",
    code: "export const Card = (): React.JSX.Element => <></>;",
  },
  {
    name: "a component the file renders, though it returns null",
    filename: "Room.test.tsx",
    code: "function Lobby() { return null; }\nexport const shown = <Lobby />;",
  },
  {
    name: "a component declared to return JSX.Element, its JSX drawn by a helper",
    filename: "MemberName.tsx",
    code: "declare const drawn: (n: string) => JSX.Element;\nexport function MemberName({ n }: { n: string }): JSX.Element { return drawn(n); }",
  },
  {
    name: "an arrow component declared to return ReactNode",
    filename: "Slot.tsx",
    code: "import type { ReactNode } from 'react';\nexport const Slot = ({ c }: { c: ReactNode }): ReactNode => c;",
  },
  {
    name: "a component rendered through a namespace is not one this file declares",
    filename: "Page.tsx",
    code: "declare const UI: { Card: () => null };\nexport const page = <UI.Card />;",
  },
  {
    name: "a variable with no initial value",
    code: "let later: () => void;\nexport { later };",
  },
  { name: "an anonymous default function", code: "export default function () { return 1; }" },
];

const REFUSED: readonly Refused[] = [
  {
    name: "a capitalised function declaration",
    filename: "steps.ts",
    code: "export function ReplacementStateChecked(): boolean { return true; }",
    errors: [{ message: /starts lower-case/u }],
  },
  {
    name: "a capitalised arrow",
    filename: "steps.ts",
    code: "export const PlayersToFlip = (n: number): number => n;",
    errors: [{ message: /starts lower-case/u }],
  },
  {
    name: "a capitalised function expression",
    filename: "steps.ts",
    code: "export const RoundLanded = function (): number { return 1; };",
    errors: [{ message: /starts lower-case/u }],
  },
  {
    name: "JSX in a .ts file doesn't make a component",
    filename: "steps.ts",
    code: "export const Heading = (): unknown => null;",
    errors: [{ message: /starts lower-case/u }],
  },
  {
    name: "a capitalised helper in a .tsx file that neither holds nor renders JSX",
    filename: "Card.tsx",
    code: "export const LabelOf = (n: number): string => String(n);\nexport const view = <span>{LabelOf(1)}</span>;",
    errors: [{ message: /starts lower-case/u }],
  },
  {
    name: "a JSX return type in a .ts file doesn't make a component",
    filename: "steps.ts",
    code: "export function Shown(): JSX.Element { return undefined as never; }",
    errors: [{ message: /starts lower-case/u }],
  },
];

describe("no-capitalised-function", () => {
  it.each(named(ALLOWED))("lets by: %s", (_name, each) => {
    // Act
    const problem = problemWith(noCapitalisedFunction, { ...each, jsx: true });

    // Assert
    expect(problem).toBeNull();
  });

  it.each(named(REFUSED))("refuses: %s", (_name, each) => {
    // Act
    const problem = problemWith(noCapitalisedFunction, { ...each, jsx: true });

    // Assert
    expect(problem).toBeNull();
  });
});
