import { describe, expect, it } from "vitest";
import { defaultLabelsBlob, gitBlobOf } from "../../../../src/facts/kinds/files.ts";

describe("a file's git blob (slice-003a2a, G5)", () => {
  it("is the one git hash-object gives, worked out by Web Crypto", async () => {
    // `git hash-object` of each, by hand (tests never run git).
    expect(await gitBlobOf(new Uint8Array())).toBe("e69de29bb2d1d6434b8b29ae775ad8c2e48c5391");
    expect(await gitBlobOf(new TextEncoder().encode("hello\n"))).toBe(
      "ce013625030ba8dba906f756967f9e9ca394464a",
    );
    expect(await defaultLabelsBlob()).toBe("edd4f3a3233fe20730f729e954b3c0f47a926edc");
  });
});
