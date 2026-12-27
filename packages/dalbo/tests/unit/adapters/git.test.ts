import { shownWords } from "dalbo-brands";
import { describe, expect, it } from "vitest";
import type { z } from "zod";
import type { AddedFile } from "#src/adapters/ports.ts";
import {
  type BranchName,
  blobSchema,
  fileTextSchema,
  branchNameSchema,
  commitSchema,
  planPathSchema,
  sliceIdSchema,
} from "dalbo-facts";
import { path } from "../../helpers/fakeContext.ts";
import { out, scripted } from "../../helpers/git/scriptedGit.ts";

const HERE = path("/r");
const OLDEST = "fedcba9876543210fedcba9876543210fedcba98";
const HEAD = "0123456789abcdef0123456789abcdef01234567";
const FIRST = "1111111111111111111111111111111111111111";
const PARENT = "2222222222222222222222222222222222222222";
const BLOB = "3333333333333333333333333333333333333333";
const PLAN_BLOB = blobSchema.parse(BLOB);
const ZERO = "0000000000000000000000000000000000000000";

const MAIN = branchNameSchema.parse("main");
const SLICE = branchNameSchema.parse("slice-003-some-short-name");
const NONE = out("", 1);

const head = (name: BranchName) => `rev-parse --verify --quiet refs/heads/${name}^{commit}`;
const OWN = `rev-list --reverse --first-parent refs/heads/${SLICE} ^refs/heads/main`;
const PARENTS = `rev-list --parents -n 1 ${FIRST}`;
const DIFF = `diff-tree -r -z --no-abbrev --no-commit-id --diff-filter=A ${PARENT} ${FIRST}`;
const added = ({ blob, path: file }: AddedFile) => `:000000 100644 ${ZERO} ${blob} A\0${file}\0`;
const fileAt = (blob: AddedFile["blob"], at: z.input<typeof planPathSchema>): AddedFile => ({
  blob,
  path: planPathSchema.parse(at),
});

describe("Code in git: the repo", () => {
  it("names the repo by its first root commit, the oldest", async () => {
    const { code } = scripted({ "rev-list --max-parents=0 HEAD": out(`${HEAD}\n${OLDEST}\n`) });
    expect(await code.repoIdentity(HERE)).toBe(OLDEST);
  });

  it("throws when the repo has no root commit", async () => {
    const { code } = scripted({ "rev-list --max-parents=0 HEAD": out("\n") });
    await expect(code.repoIdentity(HERE)).rejects.toThrow("no root commit");
  });

  it("reads the commit checked out", async () => {
    const { code } = scripted({ "rev-parse HEAD": out(`${HEAD}\n`) });
    expect(await code.head(HERE)).toBe(HEAD);
  });

  it("reads its folder, and throws with git's own words when git fails", async () => {
    const top = scripted({ "rev-parse --show-toplevel": out("/top\n") });
    expect(await top.code.repoRoot(HERE)).toBe("/top");
    const failing = scripted({ "rev-parse --show-toplevel": out("", 128, "fatal: not a repo\n") });
    await expect(failing.code.repoRoot(HERE)).rejects.toThrow(
      "git rev-parse --show-toplevel failed (exit 128): fatal: not a repo",
    );
  });

  it("says whether the working tree has changes", async () => {
    const status = "status --porcelain";
    expect(await scripted({ [status]: out(" M a.ts\n") }).code.hasUncommitted(HERE)).toBe(true);
    expect(await scripted({ [status]: out("") }).code.hasUncommitted(HERE)).toBe(false);
  });

  it("says whether a branch holds a file, by the whole tree, not the folder it runs in", async () => {
    const plan = planPathSchema.parse("docs/dalbo/plans/slice-003-some-short-name.md");
    const asked = `ls-tree --full-tree --name-only refs/heads/main -- ${plan}`;
    expect(await scripted({ [asked]: out(`${plan}\n`) }).code.holds(HERE, MAIN, plan)).toBe(true);
    expect(await scripted({ [asked]: out("") }).code.holds(HERE, MAIN, plan)).toBe(false);
  });

  it("hashes text as git would commit it, given on stdin, writing nothing", async () => {
    const { code, seen } = scripted({ "hash-object --stdin": out(`${BLOB}\n`) });
    expect(await code.hashOf(HERE, fileTextSchema.parse("# a plan\n"))).toBe(BLOB);
    expect(seen).toEqual([{ args: ["hash-object", "--stdin"], input: "# a plan\n" }]);
  });
});

describe("Code in git: where work starts", () => {
  it("is a branch's head, asked by its full ref", async () => {
    const { code, seen } = scripted({ [head(MAIN)]: out(`${HEAD}\n`) });
    expect(await code.whereWorkStarts(HERE, MAIN)).toBe(HEAD);
    expect(seen.map((each) => each.args.join(" "))).toEqual([head(MAIN)]);
  });

  it("is null for a branch that isn't there, and git's words for any other failure", async () => {
    expect(await scripted({ [head(MAIN)]: NONE }).code.whereWorkStarts(HERE, MAIN)).toBeNull();
    const broken = scripted({ [head(MAIN)]: out("", 128, "fatal: bad object") });
    await expect(broken.code.whereWorkStarts(HERE, MAIN)).rejects.toThrow("fatal: bad object");
  });
});

const there = { [head(SLICE)]: out(`${HEAD}\n`), [head(MAIN)]: out(`${OLDEST}\n`) };

describe("Code in git: what a slice's branch began with", () => {
  it("says when the branch, or the branch it started on, isn't there", async () => {
    expect(await scripted({ [head(SLICE)]: NONE }).code.sliceStart(HERE, SLICE, MAIN)).toEqual({
      kind: "missing",
    });
    const noOnto = scripted({ [head(SLICE)]: out(`${HEAD}\n`), [head(MAIN)]: NONE });
    expect(await noOnto.code.sliceStart(HERE, SLICE, MAIN)).toEqual({ kind: "onto-missing" });
  });

  it("says when the branch has nothing of its own yet", async () => {
    const { code } = scripted({ ...there, [OWN]: out("") });
    expect(await code.sliceStart(HERE, SLICE, MAIN)).toEqual({ kind: "empty" });
  });

  it("finds its first commit, that commit's parent, and the files it added", async () => {
    const plan = "docs/dalbo/plans/slice-003-some-short-name.md";
    const { code } = scripted({
      ...there,
      [OWN]: out(`${FIRST}\n${HEAD}\n`),
      [PARENTS]: out(`${FIRST} ${PARENT}\n`),
      [DIFF]: out(
        `${added(fileAt(PLAN_BLOB, plan))}${added(fileAt(blobSchema.parse(OLDEST), "with space.md"))}`,
      ),
    });
    expect(await code.sliceStart(HERE, SLICE, MAIN)).toEqual({
      kind: "began",
      commit: FIRST,
      parent: PARENT,
      added: [
        { path: plan, blob: BLOB },
        { path: "with space.md", blob: OLDEST },
      ],
    });
  });
});

describe("Code in git: a branch whose beginning can't be read", () => {
  it("throws for a first commit with no parent, or output it can't account for", async () => {
    const orphan = scripted({ ...there, [OWN]: out(`${FIRST}\n`), [PARENTS]: out(`${FIRST}\n`) });
    await expect(orphan.code.sliceStart(HERE, SLICE, MAIN)).rejects.toThrow("has no parent");
    const garbled = scripted({
      ...there,
      [OWN]: out(`${FIRST}\n`),
      [PARENTS]: out(`${FIRST} ${PARENT}\n`),
      [DIFF]: out(`${added(fileAt(PLAN_BLOB, "a.md"))}:000000 100644 ${ZERO} ${BLOB} M\0b.md\0`),
    });
    await expect(garbled.code.sliceStart(HERE, SLICE, MAIN)).rejects.toThrow(
      "output that isn't only files added",
    );
  });
});

describe("Code in git: starting a slice, by hand", () => {
  it("prints the maintainer's three commands to make the branch, the plan written already", async () => {
    const { code, printed, seen } = scripted({});
    await code.startSlice(HERE, {
      slice: sliceIdSchema.parse("slice-003"),
      branch: SLICE,
      onto: commitSchema.parse(HEAD),
      plan: { path: planPathSchema.parse("docs/dalbo/plans/it's a plan.md"), blob: PLAN_BLOB },
      made: false,
      into: null,
    });
    expect(printed).toEqual([
      [
        "For the maintainer, git (from Code's by-hand implementer):",
        `  git switch -c ${SLICE} ${HEAD}`,
        "  git add 'docs/dalbo/plans/it'\\''s a plan.md'",
        "  git commit -m 'plan: approved'",
      ].join("\n"),
    ]);
    expect(seen).toEqual([]);
  });

  it("styles the commands as commands, and not the line that introduces them", async () => {
    const { code, printed } = scripted({}, (style, words) =>
      shownWords(`<${style}>${words}</${style}>`),
    );
    await code.startSlice(HERE, {
      slice: sliceIdSchema.parse("slice-003"),
      branch: SLICE,
      onto: commitSchema.parse(HEAD),
      plan: { path: planPathSchema.parse("docs/dalbo/plans/p.md"), blob: PLAN_BLOB },
      made: false,
      into: null,
    });
    expect(printed[0]?.split("\n")).toEqual([
      "For the maintainer, git (from Code's by-hand implementer):",
      `<command>  git switch -c ${SLICE} ${HEAD}</command>`,
      "<command>  git add docs/dalbo/plans/p.md</command>",
      "<command>  git commit -m 'plan: approved'</command>",
    ]);
  });
});

describe("Code in git: a purpose subslice's start, with no plan (slice-003a2a, Design 6)", () => {
  it("prints the command for its branch alone, with no commit", async () => {
    const { code, printed } = scripted({});
    await code.startSlice(HERE, {
      slice: sliceIdSchema.parse("slice-003.verification"),
      branch: SLICE,
      onto: commitSchema.parse(HEAD),
      plan: null,
      made: false,
      into: null,
    });
    expect(printed).toEqual([
      [
        "For the maintainer, git (from Code's by-hand implementer):",
        `  git switch -c ${SLICE} ${HEAD}`,
      ].join("\n"),
    ]);
  });
});

describe("Code in git: a slice's branch made already (cl-rp1's finding 2 on slice-002a)", () => {
  it("switches to a branch there already, rather than make it again (cl-rp1's finding 2)", async () => {
    const { code, printed } = scripted({});
    await code.startSlice(HERE, {
      slice: sliceIdSchema.parse("slice-003"),
      branch: SLICE,
      onto: commitSchema.parse(HEAD),
      plan: { path: planPathSchema.parse("docs/dalbo/plans/p.md"), blob: PLAN_BLOB },
      made: true,
      into: null,
    });
    expect(printed[0]?.split("\n")[1]).toBe(`  git switch ${SLICE}`);
  });
});
