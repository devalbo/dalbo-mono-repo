import { expect, it } from "vitest";
import { sign } from "../src/sign.ts";

it("names a positive number", () => {
  expect(sign(1)).toBe("not negative");
});
