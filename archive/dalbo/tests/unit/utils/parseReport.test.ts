import { describe, expect, it } from "vitest";
import { z } from "zod";
import { parseReport } from "../../../src/utils/parseReport.ts";

const schema = z.object({ n: z.number() });

describe("parseReport", () => {
  it("parses a report that matches", () => {
    expect(parseReport(schema, '{"n":1,"extra":true}', "r")).toEqual({ n: 1 });
  });

  it("throws, naming the report, when it isn't JSON", () => {
    expect(() => parseReport(schema, "nope", "the thing")).toThrow("dalbo: the thing is not JSON");
  });

  it("throws, naming the report, when its shape is wrong", () => {
    expect(() => parseReport(schema, '{"n":"1"}', "the thing")).toThrow(
      "dalbo: the thing has an unexpected shape",
    );
  });
});
