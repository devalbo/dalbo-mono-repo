import { agentSchema, fileTextSchema } from "dalbo-facts";
import { describe, expect, it } from "vitest";
import { type BuiltFor, builtForSchema } from "#src/workspace/shipped/builtHere.contract.ts";
import { builtForIn, onFor } from "#src/workspace/shipped/launcher/flag.ts";

/** Who the built dalbo is on for (slice-045d, Design 11), by a reader that loads nothing, held to the schemas it stands in for. */

const [OPS, RV] = [agentSchema.parse("cl-ops1"), agentSchema.parse("cl-rv1")];

describe("builtForIn", () => {
  it.each<BuiltFor>([
    { is: "everyone" },
    { is: "these", agents: [OPS] },
    { is: "these", agents: [OPS, RV] },
  ])("reads %j as it's written, and as the contract's schema has it", (builtFor) => {
    // Arrange
    const text = fileTextSchema.parse(`${JSON.stringify(builtFor)}\n`);

    // Act
    const read = builtForIn(text);

    // Assert
    expect(read).toStrictEqual(builtFor);
    expect(builtForSchema.parse(JSON.parse(text))).toStrictEqual(read);
  });

  it.each([
    "",
    '{"is":"every',
    "{}",
    "null",
    '{"is":"nobody"}',
    '{"is":"everyone","agents":[]}',
    '{"is":"these"}',
    '{"is":"these","agents":[]}',
    '{"is":"these","agents":"cl-ops1"}',
    '{"is":"these","agents":["Not An Agent"]}',
    '{"is":"these","agents":["cl-ops1",5]}',
    '{"is":"these","agents":["cl-ops1","no one"]}',
    '{"is":"those","agents":["cl-ops1"]}',
  ])("is nobody for %j", (text) => {
    // Act, Assert
    expect(builtForIn(fileTextSchema.parse(text))).toBeNull();
  });

  it("is nobody for no file", () => {
    // Act, Assert
    expect(builtForIn(null)).toBeNull();
  });
});

const ON: readonly BuiltFor[] = [{ is: "these", agents: [OPS] }];

describe("onFor", () => {
  it("is on for everyone, whoever they are, and one with no name too", () => {
    // Act
    const on = [OPS, RV, null].map((runner) => onFor({ is: "everyone" }, runner));

    // Assert
    expect(on).toStrictEqual([true, true, true]);
  });

  it("is on for those named and for no other, and for nobody with no file", () => {
    // Act
    const [these, nobody] = [...ON, null].map((builtFor) =>
      [OPS, RV, null].map((runner) => onFor(builtFor, runner)),
    );

    // Assert
    expect(these).toStrictEqual([true, false, false]);
    expect(nobody).toStrictEqual([false, false, false]);
  });
});
