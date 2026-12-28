import { describe, expect, it } from "vitest";
import { askedOf, became } from "#tests/helpers/cases.ts";
import { type Files, laidOut, ranOn, type Source } from "#tests/helpers/onFiles.ts";

/** slice-064a, Design 9: a parameter's default is taken out, and given by each call that left it, or the place is left. */

const HERE = "packages/a/src/add.ts";
const THERE = "packages/b/src/uses.ts";
const ADD = "export const add = (a: number, b = 1): number => a + b;\n";
const uses = (body: Source): Files => ({
  [HERE]: ADD,
  [THERE]: `import { add } from "../../a/src/add.ts";\n${body}\n`,
});

describe("a default", () => {
  it("goes, and each call that left it gives it, a call that didn't as it was", async () => {
    // Act
    const { answer, after } = await ranOn({
      files: uses("add(1); add(1, 2);"),
      asked: askedOf("required-parameter", "packages/a", "packages/b"),
    });

    // Assert
    const [declared = "", called = ""] = [...after.values()].map((text) => laidOut(text));

    expect(declared).not.toContain("=1");
    expect(called).toContain("add(1,1);add(1,2);");
    expect(answer).toMatchObject({ left: [] });
  });

  it("is left where a call that needs it is in a folder that mayn't change, naming its file", async () => {
    // Arrange
    const files = uses("add(1);");

    // Act
    const { answer, after } = await ranOn({ files, asked: askedOf("required-parameter") });

    // Assert
    expect([...after.values()]).toStrictEqual(Object.values(files));
    expect(answer).toMatchObject({
      changed: [],
      left: [{ left: { why: "call-outside", file: THERE } }],
    });
  });
});

describe("a default no call left, or not every call can be told", () => {
  it("goes where the call out there gives the value itself", async () => {
    // Act
    const { answer } = await ranOn({
      files: uses("add(1, 2);"),
      asked: askedOf("required-parameter"),
    });

    // Assert
    expect(answer).toMatchObject({ changed: [{ file: HERE }], left: [] });
  });

  it.each<[what: Source, body: Source]>([
    [
      "it's given as a value",
      "const add = (a: number, b = 1) => a + b; void [1].map((n) => add(n)); void [1].map(add);",
    ],
    [
      "its default is a name the call hasn't",
      "{ const k = 2; var add = (a: number, b = k) => a + b; } add(1);",
    ],
  ])("is left where not every call can be seen, or have it: %s", async (_what, body) => {
    // Act
    const { source, left } = await became(askedOf("required-parameter"), body);

    // Assert
    expect(source).toBe(laidOut(body));
    expect(left).toMatchObject([{ why: "not-every-call" }]);
  });
});
