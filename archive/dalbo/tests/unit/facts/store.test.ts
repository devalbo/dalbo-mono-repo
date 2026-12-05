import { describe, expect, it } from "vitest";
import { canonicalJson, factId, withIds } from "../../../src/facts/store.ts";
import { taskCountFact, taskRunFact } from "../../helpers/factStoreContract.ts";

describe("canonicalJson", () => {
  it("sorts object keys at every depth, and keeps array order", () => {
    expect(canonicalJson({ b: 1, a: { d: [2, 1], c: null } })).toBe(
      '{"a":{"c":null,"d":[2,1]},"b":1}',
    );
  });
});

describe("factId", () => {
  it("is the same for the same fact, whatever its key order", () => {
    const fact = taskCountFact({ taskRun: "r" });
    const reordered = { value: 0, counter: "errors", taskRun: "r", type: "taskCount" } as const;
    expect(factId(reordered)).toBe(factId(fact));
    expect(factId(fact)).toMatch(/^[\w-]{22}$/u);
  });

  it("differs when anything differs", () => {
    expect(factId(taskRunFact({ ms: 1 }))).not.toBe(factId(taskRunFact({ ms: 2 })));
  });
});

describe("withIds", () => {
  it("keys facts by id, each once, in order", () => {
    const ids = withIds([taskRunFact(), taskCountFact(), taskRunFact()]);
    expect([...ids.values()]).toEqual([taskRunFact(), taskCountFact()]);
  });
});
