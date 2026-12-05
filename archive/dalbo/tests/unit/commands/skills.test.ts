import { readdir, readFile } from "node:fs/promises";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { runCli } from "../../../src/cli/main.ts";
import { installSkills, SKILLS, SKILLS_DIR } from "../../../src/commands/skills.ts";
import { coordContext, dataOf, HERE } from "../../helpers/coord.ts";

describe("dalbo's skills", () => {
  it("ships a SKILL.md for each skill it lists, named for its folder, and lists every folder", async () => {
    expect((await readdir(SKILLS_DIR)).toSorted()).toEqual([...SKILLS].toSorted());
    for (const name of SKILLS) {
      const text = await readFile(join(SKILLS_DIR, name, "SKILL.md"), "utf8");
      expect(text).toMatch(new RegExp(`^---\\nname: ${name}\\ndescription:`, "u"));
    }
  });
});

describe("dalbo skills install", () => {
  it("links each skill into .claude/skills by a relative path, and leaves one already there", async () => {
    const fake = coordContext();
    const first = dataOf(await installSkills(fake.ctx, HERE, "/repo/packages/dalbo/skills"));
    expect(first).toEqual({ linked: ["dalbo-init"], already: [], into: "/repo/.claude/skills" });
    expect([...fake.links]).toEqual([
      ["/repo/.claude/skills/dalbo-init", "../../packages/dalbo/skills/dalbo-init"],
    ]);
    const again = dataOf(await installSkills(fake.ctx, HERE));
    expect(again).toMatchObject({ linked: [], already: ["dalbo-init"] });
    expect(await installSkills(fake.ctx, "/nowhere")).toMatchObject({
      error: { code: "ROOT_NOT_FOUND" },
    });
  });

  it("says what it linked, and what was there", async () => {
    const fake = coordContext();
    expect(await runCli(fake.ctx, ["skills", "install"], HERE)).toBe(0);
    expect(fake.printed.at(-1)).toBe("dalbo: linked dalbo-init into /repo/.claude/skills");
    expect(await runCli(fake.ctx, ["skills", "install"], HERE)).toBe(0);
    expect(fake.printed.at(-1)).toBe("dalbo: dalbo-init is already in /repo/.claude/skills");
  });
});
