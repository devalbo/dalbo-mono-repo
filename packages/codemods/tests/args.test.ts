import { describe, expect, it } from "vitest";
import { z } from "zod";
import { argsOf } from "#src/codemods/args.ts";

/** A codemod's arguments (src/codemods/args.ts): `--name value` pairs, read by its schema. */

const PAIR = z.strictObject({ from: z.enum(["a", "b"]), to: z.enum(["a", "b"]) });

describe("a codemod's arguments", () => {
  it("are its --name value pairs, read by its schema", () => {
    // Act, Assert
    expect(argsOf(PAIR, ["--from", "a", "--to", "b"])).toStrictEqual({ from: "a", to: "b" });
  });

  it.each([
    { what: "a flag with no value", argv: ["--from", "a", "--to"], says: "--to isn't one" },
    { what: "a value with no flag", argv: ["from", "a"], says: "from isn't one" },
  ])("refuse $what", ({ argv, says }) => {
    // Act, Assert
    expect(() => argsOf(PAIR, argv)).toThrow(says);
  });

  it("refuse a pair the schema doesn't take", () => {
    // Act, Assert
    expect(() => argsOf(PAIR, ["--from", "a", "--to", "c"])).toThrow(z.ZodError);
  });
});
