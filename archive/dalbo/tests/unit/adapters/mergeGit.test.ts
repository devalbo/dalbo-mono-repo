import { describe, expect, it } from "vitest";
import { gitOver } from "../../../src/adapters/git.ts";
import type { ProcessOutput, Processes } from "../../../src/adapters/ports.ts";

const answering = (
  answer: (args: readonly string[]) => ProcessOutput,
): Processes & { seen: string[][] } => {
  const seen: string[][] = [];
  return {
    seen,
    run: (_command, args) => {
      seen.push([...args]);
      return Promise.resolve(answer(args));
    },
    isAlive: () => false,
    stream: () => Promise.resolve(0),
  };
};

const out = (stdout: string, code = 0): ProcessOutput => ({ code, stdout, stderr: "" });

describe("gitOver: reading for merges", () => {
  it("resolves a revision to its commit, or to undefined when it names none", async () => {
    const found = answering(() => out("abc123\n"));
    expect(await gitOver(found).resolve("/r", "main")).toBe("abc123");
    expect(found.seen).toEqual([["rev-parse", "--verify", "--quiet", "main^{commit}"]]);
    expect(await gitOver(answering(() => out("", 1))).resolve("/r", "nope")).toBeUndefined();
  });

  it("names the branch out, or none when HEAD is detached", async () => {
    expect(await gitOver(answering(() => out("main\n"))).currentBranch("/r")).toBe("main");
    expect(await gitOver(answering(() => out("", 1))).currentBranch("/r")).toBeUndefined();
  });

  it("is clean only when status lists nothing, untracked files included", async () => {
    const clean = answering(() => out(""));
    expect(await gitOver(clean).isClean("/r")).toBe(true);
    expect(clean.seen).toEqual([["status", "--porcelain", "--untracked-files=all"]]);
    expect(await gitOver(answering(() => out("?? new.txt\n"))).isClean("/r")).toBe(false);
  });

  it("finds the shared git folder, or none outside a repo", async () => {
    expect(await gitOver(answering(() => out("/r/.git\n"))).commonDir("/r")).toBe("/r/.git");
    expect(await gitOver(answering(() => out("", 128))).commonDir("/x")).toBeUndefined();
  });

  it("splits each commit's full message", async () => {
    const processes = answering(() => out("one\n\n\0two\n\nwith a body\n\0\n"));
    expect(await gitOver(processes).messages("/r", "main", "f")).toEqual([
      "one",
      "two\n\nwith a body",
    ]);
    expect(processes.seen).toEqual([["log", "--format=%B%x00", "main..f"]]);
  });

  it("reads a commit's parents and subject", async () => {
    const git = gitOver(
      answering((args) => out(args[0] === "rev-list" ? "c p1 p2\n" : "the line\n")),
    );
    expect(await git.parents("/r", "c")).toEqual(["p1", "p2"]);
    expect(await git.subject("/r", "c")).toBe("the line");
  });
});

describe("gitOver: merge-tree", () => {
  it("hands back the tree of a clean merge", async () => {
    const processes = answering(() => out("tree1\n"));
    expect(await gitOver(processes).mergeTree("/r", "main", "f")).toEqual({
      clean: true,
      tree: "tree1",
    });
    expect(processes.seen).toEqual([
      ["merge-tree", "--write-tree", "--name-only", "--no-messages", "main", "f"],
    ]);
  });

  it("lists the conflicted files", async () => {
    const git = gitOver(answering(() => out("tree1\na.ts\nb.ts\n", 1)));
    expect(await git.mergeTree("/r", "main", "f")).toEqual({
      clean: false,
      conflicts: ["a.ts", "b.ts"],
    });
  });

  it("throws when git can't merge at all", () => {
    const git = gitOver(answering(() => ({ code: 128, stdout: "", stderr: "fatal: bad\n" })));
    return expect(git.mergeTree("/r", "main", "f")).rejects.toThrow(
      "git merge-tree failed (exit 128): fatal: bad",
    );
  });
});

describe("gitOver: writing for merges", () => {
  it("writes commits and refs", async () => {
    const processes = answering(() => out("c1\n"));
    const git = gitOver(processes);
    expect(await git.commitTree("/r", "t", ["p1", "p2"], "Merge it")).toBe("c1");
    await git.updateRef("/r", "refs/merge/candidate", "c1");
    await git.deleteRef("/r", "refs/merge/candidate");
    expect(processes.seen).toEqual([
      ["commit-tree", "t", "-p", "p1", "-p", "p2", "-m", "Merge it"],
      ["update-ref", "refs/merge/candidate", "c1"],
      ["update-ref", "-d", "refs/merge/candidate"],
    ]);
  });

  it("makes and switches worktrees, commits one file, and fast-forwards", async () => {
    const processes = answering((args) => out(args[0] === "rev-parse" ? "c2\n" : ""));
    const git = gitOver(processes);
    await git.addWorktree("/r", "/r-merge", "c1");
    await git.checkoutDetached("/r-merge", "c1");
    expect(await git.commitPath("/r-merge", "docs/x.md", "record it")).toBe("c2");
    await git.fastForward("/r", "refs/merge/candidate");
    expect(processes.seen).toEqual([
      ["worktree", "add", "--detach", "/r-merge", "c1"],
      ["checkout", "--detach", "--quiet", "c1"],
      ["add", "--", "docs/x.md"],
      ["commit", "--quiet", "-m", "record it", "--", "docs/x.md"],
      ["rev-parse", "HEAD"],
      ["merge", "--ff-only", "--quiet", "refs/merge/candidate"],
    ]);
  });
});
