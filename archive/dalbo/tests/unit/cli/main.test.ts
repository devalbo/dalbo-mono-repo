import { handOffBranches } from "../../helpers/handOffs.ts";
import { describe, expect, it } from "vitest";
import { ALL_TASKS, USAGE, runCli } from "../../../src/cli/main.ts";
import { fakeContext, workspaceFiles } from "../../helpers/fakeContext.ts";
import { RUN_REPORT, moonProjects, runReport } from "../../helpers/moon.ts";
import { resultFile } from "../../helpers/results.ts";

const P = "/repo/packages/p";
const projects = moonProjects({ p: P });
/** A workspace where `moon run` leaves this run report, and the lint check its result. */
const moonRun = (lintStatus: "pass" | "fail") => {
  const { [RUN_REPORT]: report, ...files } = lastRunFiles(lintStatus);
  return { files, moonWrites: { [RUN_REPORT]: report }, script: projects };
};

const lastRunFiles = (lintStatus: "pass" | "fail") => ({
  ...workspaceFiles(),
  [RUN_REPORT]: runReport([
    { target: "p:lint", status: lintStatus === "pass" ? "passed" : "failed" },
  ]),
  [`${P}/.check/lint.json`]: resultFile({ status: lintStatus }),
});

describe("runCli: everything", () => {
  it("runs every check through moon, records, and passes on a clean verdict", async () => {
    const fake = fakeContext(moonRun("pass"));
    expect(await runCli(fake.ctx, [], P)).toBe(0);
    expect(fake.streamed).toEqual([{ tool: "moon", args: ["run", ...ALL_TASKS], cwd: "/repo" }]);
    expect(fake.printed.slice(-2)).toEqual([
      "dalbo: from moon's cache, 0 of 1 tasks",
      "dalbo: all 1 checks passed",
    ]);
  });

  it("fails on a failed check, and passes --force through to moon", async () => {
    const fake = fakeContext(moonRun("fail"));
    expect(await runCli(fake.ctx, ["--force"], P)).toBe(1);
    expect(fake.streamed[0]?.args.at(-1)).toBe("--force");
    expect(await runCli(fake.ctx, ["all", "--force"], P)).toBe(1);
  });

  it("can't run everything outside a workspace, or without a run report", async () => {
    expect(await runCli(fakeContext().ctx, ["all"], "/nowhere")).toBe(2);
    const noReport = fakeContext({ files: workspaceFiles(), script: projects });
    expect(await runCli(noReport.ctx, ["all"], P)).toBe(2);
    expect(noReport.printed.at(-1)).toContain("REPORT_MISSING");
    const badStore = fakeContext(moonRun("pass"));
    expect(await runCli(badStore.ctx, ["all", "--store", "evolu"], P)).toBe(2);
    expect(badStore.printed.at(-1)).toContain("AUTHOR_REQUIRED");
  });
});

describe("runCli: everything, when moon leaves no report", () => {
  it("doesn't record the run before as this one when moon leaves no report", async () => {
    const fake = fakeContext({ files: lastRunFiles("pass"), script: projects });
    expect(await runCli(fake.ctx, ["all"], P)).toBe(2);
    expect(fake.printed.at(-1)).toContain("REPORT_MISSING");
  });

  it("gives up when the verdict can't be read", async () => {
    const fake = fakeContext({
      files: workspaceFiles(),
      moonWrites: { [RUN_REPORT]: runReport([]) },
      script: projects,
    });
    let reads = 0;
    const ctx = {
      ...fake.ctx,
      files: {
        ...fake.ctx.files,
        exists: (path: string) =>
          path === RUN_REPORT ? Promise.resolve(reads++ === 0) : fake.ctx.files.exists(path),
      },
    };
    expect(await runCli(ctx, ["all"], P)).toBe(2);
  });
});

describe("runCli: one check", () => {
  it("runs one check and exits by its status", async () => {
    const fake = fakeContext({ files: workspaceFiles() });
    expect(await runCli(fake.ctx, ["run", "format"], P)).toBe(0);
    expect(fake.printed.at(-1)).toBe("✓ format @x/p: unformatted 0");
    const failing = fakeContext({
      files: workspaceFiles(),
      script: () => ({ code: 1, stdout: "", stderr: "" }),
    });
    expect(await runCli(failing.ctx, ["run", "format"], P)).toBe(1);
  });

  it("refuses an unknown check, and reports a command's error", async () => {
    const fake = fakeContext({ files: workspaceFiles() });
    expect(await runCli(fake.ctx, ["run", "spelling"], P)).toBe(2);
    expect(fake.printed.at(-1)).toContain('unknown check "spelling"');
    expect(await runCli(fake.ctx, ["run"], P)).toBe(2);
    expect(await runCli(fakeContext().ctx, ["run", "lint"], "/nowhere")).toBe(2);
  });
});

describe("runCli: the other commands", () => {
  it("records, times, gives a verdict and lists exceptions", async () => {
    const fake = fakeContext({ files: lastRunFiles("pass"), script: projects });
    expect(await runCli(fake.ctx, ["record"], P)).toBe(0);
    expect(fake.printed.at(-2)).toMatch(/^dalbo: recorded 1 task runs to /u);
    expect(fake.printed.at(-1)).toBe("dalbo: from moon's cache, 0 of 1 tasks");
    expect(await runCli(fake.ctx, ["times", "--project", "p", "--task", "lint"], P)).toBe(0);
    expect(fake.printed.at(-1)).toContain("p:lint");
    expect(await runCli(fake.ctx, ["times"], P)).toBe(0);
    expect(await runCli(fake.ctx, ["verdict"], P)).toBe(0);
    expect(await runCli(fake.ctx, ["exceptions"], P)).toBe(0);
    expect(fake.printed.at(-1)).toBe("dalbo: no exceptions");
    const failing = fakeContext({ files: lastRunFiles("fail"), script: projects });
    expect(await runCli(failing.ctx, ["verdict"], P)).toBe(1);
  });

  it("installs hooks only when asked to install", async () => {
    const fake = fakeContext({ files: workspaceFiles() });
    expect(await runCli(fake.ctx, ["hooks", "install"], P)).toBe(0);
    expect(fake.printed.at(-1)).toBe("dalbo: git hooks now run from .githooks/");
    expect(await runCli(fake.ctx, ["hooks", "install"], P)).toBe(0);
    expect(fake.printed.at(-1)).toBe("dalbo: git hooks already run from .githooks/");
    expect(await runCli(fake.ctx, ["hooks"], P)).toBe(2);
  });

  it("shows usage for help, and fails on anything else", async () => {
    const fake = fakeContext();
    expect(await runCli(fake.ctx, ["help"], P)).toBe(0);
    expect(fake.printed.at(-1)).toBe(USAGE);
    expect(await runCli(fake.ctx, ["frobnicate"], P)).toBe(2);
  });
});

describe("runCli: facts and the relay", () => {
  const fact = JSON.stringify({
    type: "taskCount",
    taskRun: "r",
    counter: "errors",
    value: 1,
  });

  it("writes facts, then lists them a line each", async () => {
    const fake = fakeContext({ files: workspaceFiles() });
    const args = ["--store", "evolu", "--author", "agent-a"];
    expect(await runCli(fake.ctx, ["facts", "write", "--json", fact, ...args], P)).toBe(0);
    expect(fake.printed.at(-1)).toBe("dalbo: wrote 1 facts, 0 already there");
    expect(await runCli(fake.ctx, ["facts", "list", "taskCount", ...args], P)).toBe(0);
    expect(JSON.parse(fake.printed.at(-1) ?? "")).toMatchObject({
      counter: "errors",
      author: "agent-a",
    });
  });

  it("shows usage for a write without facts, or no action, and reports a refusal", async () => {
    const fake = fakeContext({ files: workspaceFiles() });
    expect(await runCli(fake.ctx, ["facts", "write"], P)).toBe(2);
    expect(await runCli(fake.ctx, ["facts"], P)).toBe(2);
    expect(fake.printed.at(-1)).toBe(USAGE);
    expect(await runCli(fake.ctx, ["facts", "list", "taskRun", "--store", "evolu"], P)).toBe(2);
    expect(fake.printed.at(-1)).toContain("AUTHOR_REQUIRED");
  });

  it("records to a store when one is named", async () => {
    const fake = fakeContext({ files: lastRunFiles("pass"), script: projects });
    expect(await runCli(fake.ctx, ["record", "--store", "sqlite"], P)).toBe(0);
    expect(fake.printed.at(-2)).toMatch(/, and 2 new facts to the store$/u);
    expect(await runCli(fake.ctx, ["record", "--author", "a"], P)).toBe(0);
    expect(await runCli(fake.ctx, ["record", "--relay", "ws://x/"], P)).toBe(0);
    expect(fake.facts.opened).toHaveLength(3);
  });
});

describe("runCli: runs and the relay", () => {
  it("lists the runs dalbo all began, unfinished ones included", async () => {
    const fake = fakeContext(moonRun("pass"));
    expect(await runCli(fake.ctx, ["runs"], P)).toBe(0);
    expect(fake.printed.at(-1)).toBe("dalbo: no runs yet; dalbo all records each run it begins");
    await runCli(fake.ctx, ["all"], P);
    expect(await runCli(fake.ctx, ["runs"], P)).toBe(0);
    expect(fake.printed.at(-1)).toContain("passed; cache 0 of 1");
    expect(await runCli(fake.ctx, ["runs", "--store", "nope"], P)).toBe(2);
    expect(await runCli(fake.ctx, ["runs", "--running"], P)).toBe(0);
    expect(fake.printed.at(-1)).toBe("dalbo: nothing running");
    expect(await runCli(fake.ctx, ["smells", "--project", "p"], P)).toBe(0);
    expect(fake.printed.at(-1)).toBe("dalbo: no smells measured yet; a lint run measures them");
    expect(await runCli(fake.ctx, ["smells", "--store", "nope"], P)).toBe(2);
  });

  it("serves the relay, saying where", async () => {
    const fake = fakeContext({ files: workspaceFiles() });
    expect(await runCli(fake.ctx, ["relay", "--port", "4400"], P)).toBe(0);
    expect(fake.printed.at(-1)).toBe(
      "dalbo relay: serving ws://localhost:4400/ until stopped (Ctrl-C)",
    );
  });
});

describe("runCli: candidate and land", () => {
  it("builds and checks a candidate, then lands it", async () => {
    // Twelve readings go to the facts and the slot before the check starts (see candidate.test.ts).
    const fake = await handOffBranches(
      fakeContext({ clock: [...Array.from({ length: 13 }, () => 0), 4_000] }),
    );
    const args = ["candidate", "--message", "Merge feature", "feature", "--worktree", "/m"];
    expect(await runCli(fake.ctx, args, "/repo")).toBe(0);
    expect(fake.printed.at(-1)).toBe(
      "dalbo candidate ✓: feature built and checked in 4s; land it from main's folder with: pnpm land",
    );
    expect(await runCli(fake.ctx, ["land"], "/repo")).toBe(0);
    expect(fake.printed.at(-1)).toMatch(/^dalbo land ✓: main is now c3: Merge feature$/u);
  });

  it("prints the usage for a candidate without a message or a branch", async () => {
    const fake = fakeContext();
    expect(await runCli(fake.ctx, ["candidate", "feature"], "/repo")).toBe(2);
    expect(await runCli(fake.ctx, ["candidate", "--message", "m"], "/repo")).toBe(2);
    expect(fake.printed).toEqual([
      "dalbo: Missing option `--message`.",
      USAGE,
      "dalbo: name a branch to merge",
      USAGE,
    ]);
  });

  it("reports a refusal", async () => {
    const fake = fakeContext();
    expect(await runCli(fake.ctx, ["land"], "/repo")).toBe(2);
    expect(fake.printed.at(-1)).toMatch(/^dalbo: NO_CANDIDATE: /u);
  });
});
