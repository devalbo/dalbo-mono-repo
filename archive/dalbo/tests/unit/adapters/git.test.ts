import { describe, expect, it } from "vitest";
import { gitOver } from "../../../src/adapters/git.ts";
import type { ProcessOutput, Processes } from "../../../src/adapters/ports.ts";

const processesAnswering = (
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

const out = (stdout: string): ProcessOutput => ({ code: 0, stdout, stderr: "" });

describe("gitOver", () => {
  it("names the repo by its first root commit, the oldest", () => {
    const git = gitOver(processesAnswering(() => out("newer\noldest\n")));
    return expect(git.rootCommit("/r")).resolves.toBe("oldest");
  });

  it("throws when the repo has no root commit", () => {
    const git = gitOver(processesAnswering(() => out("\n")));
    return expect(git.rootCommit("/r")).rejects.toThrow("no root commit");
  });

  it("throws with git's own message when git fails", () => {
    const git = gitOver(
      processesAnswering(() => ({ code: 128, stdout: "", stderr: "fatal: not a repo\n" })),
    );
    return expect(git.head("/r")).rejects.toThrow(
      "git rev-parse --short HEAD failed (exit 128): fatal: not a repo",
    );
  });

  it("reads the head and top level", async () => {
    const git = gitOver(
      processesAnswering((args) => out(args.includes("--short") ? "abc\n" : "/top\n")),
    );
    expect(await git.head("/r")).toBe("abc");
    expect(await git.topLevel("/r")).toBe("/top");
  });
});

describe("gitOver: what a branch changed", () => {
  it("reads the files changed between two commits, a binary file's counts as null", async () => {
    const asked: (readonly string[])[] = [];
    const git = gitOver(
      processesAnswering((args) => {
        asked.push(args);
        return out("10\t2\tsrc/a.ts\n-\t-\tlogo.png\n");
      }),
    );
    expect(await git.changedFiles("/r", "main", "f1")).toEqual([
      { path: "src/a.ts", added: 10, removed: 2 },
      { path: "logo.png", added: null, removed: null },
    ]);
    expect(asked[0]).toEqual(["diff", "--numstat", "main...f1"]);
    const empty = gitOver(processesAnswering(() => out("")));
    expect(await empty.changedFiles("/r", "main", "f1")).toEqual([]);
  });

  it("reads a path's last commit, or none", async () => {
    const asked: (readonly string[])[] = [];
    const git = gitOver(
      processesAnswering((args) => {
        asked.push(args);
        return out(args.at(-1) === "pnpm-lock.yaml" ? "c0ffee\n" : "");
      }),
    );
    expect(await git.lastCommitOf("/r", "pnpm-lock.yaml")).toBe("c0ffee");
    expect(await git.lastCommitOf("/r", "never.txt")).toBeUndefined();
    expect(asked[0]).toEqual(["log", "-1", "--format=%H", "--", "pnpm-lock.yaml"]);
  });
});

describe("gitOver: worktrees and hooks", () => {
  it("tells a linked worktree from the main checkout", async () => {
    const linked = gitOver(
      processesAnswering((args) =>
        out(args.includes("--absolute-git-dir") ? "/r/.git/worktrees/a" : "/r/.git"),
      ),
    );
    const main = gitOver(processesAnswering(() => out("/r/.git")));
    expect(await linked.isLinkedWorktree("/r")).toBe(true);
    expect(await main.isLinkedWorktree("/r")).toBe(false);
  });

  it("reads the hooks path, or none when it isn't set", async () => {
    const set = processesAnswering(() => out(".githooks\n"));
    expect(await gitOver(set).hooksPath("/r")).toBe(".githooks");
    expect(set.seen).toEqual([["config", "--get", "core.hooksPath"]]);
    const unset = processesAnswering(() => ({ code: 1, stdout: "", stderr: "" }));
    expect(await gitOver(unset).hooksPath("/r")).toBeUndefined();
  });

  it("sets the hooks path", async () => {
    const processes = processesAnswering(() => out(""));
    await gitOver(processes).setHooksPath("/r", ".githooks");
    expect(processes.seen).toEqual([["config", "core.hooksPath", ".githooks"]]);
  });
});
