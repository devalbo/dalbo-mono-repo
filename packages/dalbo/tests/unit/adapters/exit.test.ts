import { describe, expect, it } from "vitest";
import { exitOf } from "../../../src/adapters/node/exit.ts";

/** A run's exit, a crash's too (slice-033, Design 6; case 13). */

const ran = async (run: () => Promise<number>) => {
  const said: string[] = [];
  const code = await exitOf(run, (text) => {
    said.push(text);
  });
  return { code, said: said.join("") };
};

describe("a run's exit", () => {
  it("is its own, nothing printed, when it ends", async () => {
    expect(await ran(() => Promise.resolve(1))).toEqual({ code: 1, said: "" });
  });

  it("is 2, never 1, when it throws, the error printed whole: its stack, and its cause", async () => {
    const cause = new Error("the disk is gone");
    const { code, said } = await ran(() => Promise.reject(new Error("broke", { cause })));
    expect(code).toBe(2);
    expect(said).toMatch(/^Error: broke\n {4}at [\s\S]*the disk is gone/u);
  });
});
