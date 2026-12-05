import { describe, expect, it } from "vitest";
import { keepDatabaseFiles, noPageToReload, nodeEvoluDeps } from "../../../src/facts/evoluNode.ts";

describe("the Node platform for Evolu", () => {
  it("never deletes a database's files", async () => {
    expect(await keepDatabaseFiles()()).toEqual({ ok: true, value: undefined });
  });

  it("has no page to reload", () => {
    expect(noPageToReload).not.toThrow();
  });

  it("is one platform for the whole process", () => {
    expect(nodeEvoluDeps()).toBe(nodeEvoluDeps());
  });
});
