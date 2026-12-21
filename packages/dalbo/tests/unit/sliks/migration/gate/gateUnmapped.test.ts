import { describe, expect, it } from "vitest";
import type { Fake } from "../../../../helpers/fakeContext.ts";
import { append, edit, gateWorld, refusal, ROOT } from "./gateWorld.ts";

/**
 * The gate's `unmapped-accepted` (slice-012f's answer 67): an `unmapped` line devalbo's `accepted.json` doesn't name
 * fails, named; one it names, by path and line, holds. An `unmapped` header counts toward `files`, an inbox line
 * toward `inboxLines`, a difference toward neither. A file that isn't the accepted lines fails the gate, said.
 */

const ACCEPTED = `${ROOT}/sliks/migration/accepted.json`;
const MSG = "x/by-cl-vk7/msg-1.md";

const unmapped = (instead: string, path = MSG, line = 0) => ({
  kind: "unmapped",
  path,
  line,
  text: "cl-vk7 → cl-albo1 and cl-rv1 @ Dec 21 10:00:00 UTC [msg 1]:",
  instead,
});

const accept = (fake: Fake, accepted: unknown): void => {
  fake.files.set(ACCEPTED, typeof accepted === "string" ? accepted : JSON.stringify(accepted));
};

const bump = (field: string) => (text: string) =>
  text.replace(
    new RegExp(`"${field}":(\\d+)`, "u"),
    (_all, n: string) => `"${field}":${String(Number(n) + 1)}`,
  );

describe("unmapped-accepted (answer 67)", () => {
  it("fails on an unmapped line accepted.json doesn't name, naming it; holds once it does", async () => {
    const fake = await gateWorld();
    append(fake, "cl-vk7", unmapped("DIFFERENCE_UNLISTED"));
    expect((await refusal(fake))?.words).toContain(
      `unmapped-accepted: cl-vk7: {"kind":"unmapped","path":"${MSG}","line":0`,
    );
    accept(fake, [{ path: MSG, line: 0, because: "devalbo read it: two names joined with and" }]);
    expect(await refusal(fake)).toBeNull();
  });

  it("names a line by path and line: another line of the file isn't accepted", async () => {
    const fake = await gateWorld();
    append(fake, "cl-vk7", unmapped("DIFFERENCE_UNLISTED"));
    accept(fake, [
      { path: MSG, line: 3, because: "another line" },
      { path: "x/by-cl-vk7/msg-2.md", line: 0, because: "another file" },
    ]);
    expect((await refusal(fake))?.words).toContain("unmapped-accepted: cl-vk7");
  });
});

describe("unmapped lines in the identities (answer 67)", () => {
  it.each([
    ["a header, toward files", "FORM_UNKNOWN", MSG, "files"],
    ["an inbox line, toward inboxLines", "TIME_UNPLACED", "x/by-cl-vk7/inbox.md", "inboxLines"],
  ])("counts %s", async (_c, instead, path, field) => {
    const fake = await gateWorld();
    append(fake, "cl-vk7", unmapped(instead, path, 2));
    accept(fake, [{ path, line: 2, because: "read" }]);
    expect((await refusal(fake))?.words).toContain("counts-hold: cl-vk7");
    edit(fake, "cl-vk7", bump(field));
    expect(await refusal(fake)).toBeNull();
  });

  it("counts a difference toward neither, its row already counted", async () => {
    const fake = await gateWorld();
    append(fake, "cl-vk7", unmapped("DIFFERENCE_UNLISTED"));
    accept(fake, [{ path: MSG, line: 0, because: "read" }]);
    expect(await refusal(fake)).toBeNull();
  });
});

describe("accepted.json that can't be read", () => {
  it.each([
    ["isn't JSON", "not json"],
    ["isn't a list of { path, line, because }", [{ path: MSG, line: 0 }]],
  ])("%s: the gate fails, naming the file", async (_c, text) => {
    const fake = await gateWorld();
    accept(fake, text);
    const refused = await refusal(fake);
    expect(refused?.code).toBe("MIGRATION_GATE_FAILED");
    expect(refused?.words).toContain(`${ACCEPTED} can't be read as the accepted lines`);
  });
});
