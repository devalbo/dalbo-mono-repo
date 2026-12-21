import { describe, expect, it } from "vitest";
import { append, edit, gateWorld, refusal } from "./gateWorld.ts";

/**
 * The gate's `counts-hold` (slice-012f's answer 10, 57): each identity failing alone, the counts line named; the inbox's
 * held exactly, a line listed for the record counted in neither (answer 60, Q8); and a line
 * that doesn't read as the contract's, its report failing `every-author-reported`.
 */

const bump = (field: string) => (text: string) =>
  text.replace(
    new RegExp(`"${field}":(\\d+)`, "u"),
    (_all, n: string) => `"${field}":${String(Number(n) + 1)}`,
  );

describe("counts-hold failing", () => {
  it.each(["files", "relationsNamed", "inboxLines"])(
    "when %s is one more than its identity says",
    async (field) => {
      const fake = await gateWorld();
      edit(fake, "cl-vk7", bump(field));
      expect((await refusal(fake))?.words).toContain(
        `counts-hold: cl-vk7: {"kind":"counts","box":"cl-vk7"`,
      );
    },
  );

  it("holds an inbox line listed for its fate, and not one listed for the record (answer 60, Q8)", async () => {
    const fake = await gateWorld();
    const line = { kind: "listed", why: "not-to-me", path: "x/by-cl-vk7/inbox.md", line: "l" };
    append(fake, "cl-vk7", { ...line, forTheRecord: false });
    append(fake, "cl-vk7", { ...line, why: "target-not-found", forTheRecord: true });
    edit(fake, "cl-vk7", bump("inboxLines"));
    expect(await refusal(fake)).toBeNull();
    edit(fake, "cl-vk7", bump("inboxLines"));
    expect((await refusal(fake))?.words).toContain("counts-hold: cl-vk7");
  });

  it("counts a relation listed in a message, not a read listed in the inbox, toward relationsNamed", async () => {
    const fake = await gateWorld();
    append(fake, "cl-vk7", {
      kind: "listed",
      why: "target-not-found",
      path: "x/by-cl-vk7/inbox.md",
      line: "l",
      forTheRecord: false,
    });
    edit(fake, "cl-vk7", bump("inboxLines"));
    expect(await refusal(fake)).toBeNull();
    append(fake, "cl-vk7", {
      kind: "listed",
      why: "target-not-found",
      path: "x/by-cl-vk7/msg-1.md",
      line: "l",
      forTheRecord: false,
    });
    edit(fake, "cl-vk7", bump("relationsNamed"));
    expect(await refusal(fake)).toBeNull();
  });
});

describe("counts-hold's inbox, its lines only", () => {
  it("fails a line listed for its fate that the inbox's lines don't count: equality, not at most", async () => {
    const fake = await gateWorld();
    append(fake, "cl-vk7", {
      kind: "listed",
      why: "not-to-me",
      path: "x/by-cl-vk7/inbox.md",
      line: "l",
      forTheRecord: false,
    });
    expect((await refusal(fake))?.words).toContain("counts-hold: cl-vk7");
  });

  it("doesn't count a relation listed in a message toward the inbox's lines", async () => {
    const fake = await gateWorld();
    append(fake, "cl-vk7", {
      kind: "listed",
      why: "target-not-found",
      path: "x/by-cl-vk7/msg-1.md",
      line: "l",
      forTheRecord: false,
    });
    edit(fake, "cl-vk7", bump("relationsNamed"));
    edit(fake, "cl-vk7", bump("inboxLines"));
    expect((await refusal(fake))?.words).toContain("counts-hold: cl-vk7");
  });
});

describe("a report line that doesn't read", () => {
  it("fails every-author-reported, the line quoted", async () => {
    const fake = await gateWorld();
    append(fake, "cl-rv1", { kind: "counted" });
    expect((await refusal(fake))?.words).toContain(
      `every-author-reported: cl-rv1: {"kind":"counted"}`,
    );
  });
});
