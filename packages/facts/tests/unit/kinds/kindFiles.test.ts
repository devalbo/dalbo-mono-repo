import { describe, expect, it } from "vitest";
import { defaultLabelsBlob, gitBlobOf, kindJsonSchema } from "#src/kinds/files.ts";

describe("a kind's JSON Schema", () => {
  it("is of the row as it's written, each field it must have named, and no other taken", () => {
    // Act, Assert
    expect(kindJsonSchema("agentAdded")).toMatchObject({
      type: "object",
      properties: { agentKind: { type: "string", enum: ["person", "clanker"] } },
      required: ["repoId", "atTime", "agentName", "agentKind"],
      additionalProperties: false,
    });
  });
});

describe("a file's git blob (slice-003a2a, G5)", () => {
  it("is the one git hash-object gives, worked out by Web Crypto", async () => {
    // Act, Assert
    // `git hash-object` of each, by hand (tests never run git).
    await expect(gitBlobOf(new Uint8Array())).resolves.toBe(
      "e69de29bb2d1d6434b8b29ae775ad8c2e48c5391",
    );
    await expect(gitBlobOf(new TextEncoder().encode("hello\n"))).resolves.toBe(
      "ce013625030ba8dba906f756967f9e9ca394464a",
    );
    await expect(defaultLabelsBlob()).resolves.toBe("edd4f3a3233fe20730f729e954b3c0f47a926edc");
  });
});
