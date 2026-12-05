import { describe, expect, it } from "vitest";
import { COORD_USAGE } from "../../../src/cli/coord.ts";
import { runCli } from "../../../src/cli/main.ts";
import { coordContext, drawAreas, HERE } from "../../helpers/coord.ts";

/** A CLI over one fake: run a command line, get its exit code; `printed` collects the output. */
const cli = (options: Parameters<typeof coordContext>[0] = {}) => {
  const fake = coordContext(options);
  const run = (line: readonly string[]) => runCli(fake.ctx, line, HERE);
  const last = () => fake.printed.at(-1) ?? "";
  return { fake, run, last };
};

const ONE = ["--author", "clanker-1"];
const C7 = ["--author", "clanker-c7"];

/** Two slices, added, set, linked and placed through the CLI. */
const board = async () => {
  const { fake, run, last } = cli();
  await drawAreas(fake, "dalbo");
  expect(
    await run(["slice", "add", "slice-001", "--name", "first", "--plan", "p.md", ...ONE]),
  ).toBe(0);
  expect(last()).toMatch(/^dalbo: slice-001 added \S{8}$/u);
  expect(
    await run(["slice", "add", "slice-001", "--name", "first", "--plan", "p.md", ...ONE]),
  ).toBe(0);
  await run(["slice", "add", "--name", "second", ...ONE]);
  expect(last()).toMatch(/^dalbo: slice-002 added /u);
  await run(["slice", "add", "--name", "first's part", "--parent", "slice-001", ...ONE]);
  expect(last()).toMatch(/^dalbo: slice-001a added /u);
  expect(
    await run([
      "slice",
      "set",
      "slice-001",
      "--state",
      "building",
      "--owner",
      "clanker-c7",
      "--note",
      "n",
      ...ONE,
    ]),
  ).toBe(0);
  expect(await run(["slice", "link", "slice-002", "--waits-on", "slice-001", ...ONE])).toBe(0);
  expect(await run(["slice", "link", "slice-002", "--affects", "dalbo", ...ONE])).toBe(0);
  expect(await run(["slice", "place", "slice-002", ...ONE])).toBe(0);
  expect(await run(["slice", "place", "slice-001", "--before", "slice-002", ...ONE])).toBe(0);
  return { run, last };
};

describe("dalbo slice and slices", () => {
  it("adds, sets, links and places slices, and shows them", async () => {
    const { run, last } = await board();
    expect(await run(["slices"])).toBe(0);
    expect(last()).toBe(
      [
        "1.  slice-001  building  clanker-c7  first",
        "      blocks slice-002; plan p.md; note: n",
        "2.  slice-002  -  -  second",
        "      waits on slice-001; affects dalbo",
        "      slice-001a  -  -  first's part",
        "      part of slice-001",
      ].join("\n"),
    );
    expect(await run(["slices", "--state", "planned"])).toBe(0);
    expect(last()).toBe("dalbo: no slices");
  });

  it("refuses an unknown action, or a write without an author", async () => {
    const { run, last } = cli();
    expect(await run(["slice", "rename", "slice-001"])).toBe(2);
    expect(last()).toBe(COORD_USAGE);
    expect(await run(["slice"])).toBe(2);
    expect(await run(["slice", "add", "slice-001", "--name", "x"])).toBe(2);
    expect(last()).toMatch(/^dalbo: AUTHOR_REQUIRED/u);
  });

  it("shows a slice only updated, and one with no details", async () => {
    const { run, last } = cli();
    await run(["slice", "set", "slice-003", "--state", "planned", ...ONE]);
    await run(["slices"]);
    expect(last()).toBe("    slice-003  planned  -  (not added)");
  });
});

describe("dalbo agent, agents and role", () => {
  it("sets states and roles, and shows them", async () => {
    const { run, last } = cli();
    expect(
      await run([
        "agent",
        "set",
        "--state",
        "building",
        "--slice",
        "slice-001",
        "--branch",
        "c7/x",
        "--note",
        "tests",
        ...C7,
      ]),
    ).toBe(0);
    expect(last()).toMatch(/^dalbo: state set/u);
    expect(await run(["role", "grant", "clanker-1", "coordinator", ...ONE])).toBe(0);
    expect(last()).toMatch(/^dalbo: coordinator granted/u);
    expect(await run(["role", "revoke", "clanker-1", "reviewer", ...ONE])).toBe(0);
    expect(last()).toMatch(/^dalbo: reviewer revoked/u);
    expect(await run(["agents"])).toBe(0);
    expect(last()).toBe(
      ["clanker-1  -  -  [coordinator]", "clanker-c7  building  slice-001 on c7/x  tests"].join(
        "\n",
      ),
    );
  });

  it("refuses what it doesn't know, and says when there are no agents", async () => {
    const { run, last } = cli();
    expect(await run(["agent", "get"])).toBe(2);
    expect(await run(["role", "give", "a", "b"])).toBe(2);
    expect(await run(["agents"])).toBe(0);
    expect(last()).toBe("dalbo: no agents yet");
  });
});

describe("dalbo handoff, review and handoffs", () => {
  it("hands off, reviews, and shows each hand-off's verdict", async () => {
    const { run, last } = cli({ git: { head: "abc1234def" } });
    expect(await run(["handoffs"])).toBe(0);
    expect(last()).toBe("dalbo: no hand-offs");
    await run([
      "handoff",
      "--risk",
      "low",
      "--branch",
      "c7/x",
      "--slice",
      "slice-001",
      "--note",
      "n",
      "--docs-only",
      ...C7,
    ]);
    const id = last().split(" ").at(-1) ?? "";
    expect(await run(["handoffs", "--open"])).toBe(0);
    expect(last()).toBe(`${id}  c7/x@abc1234  low risk  by clanker-c7  handed-off  slice-001`);
    await run([
      "review",
      id,
      "--verdict",
      "changes-requested",
      "--commit",
      "0ld",
      "--note",
      "x",
      ...ONE,
    ]);
    await run(["handoffs"]);
    expect(last()).toBe(
      `${id}  c7/x@abc1234  low risk  by clanker-c7  changes-requested  changes-requested by clanker-1 (on an older commit)  slice-001`,
    );
  });
});

describe("dalbo comms", () => {
  it("sends, lists, acks, threads and waits", async () => {
    const { run, last, fake } = cli();
    await run([
      "comms",
      "send",
      "--to",
      "clanker-c7",
      "--body",
      "yours",
      "--slice",
      "slice-001",
      ...ONE,
    ]);
    const id = last().split(" ").at(-1) ?? "";
    expect(await run(["comms", "inbox", ...C7])).toBe(0);
    expect(last()).toBe(
      `${id}  2026-12-03T10:00:00.000Z  clanker-1 → clanker-c7 [slice-001]\n    yours\n    not acked`,
    );
    expect(await run(["comms", "wait", "--timeout", "1", ...C7])).toBe(0);
    expect(await run(["comms", "ack", id, "--note", "on it", ...C7])).toBe(0);
    expect(await run(["comms", "inbox", ...C7])).toBe(0);
    expect(last()).toBe("dalbo: nothing waiting");
    await run(["comms", "send", "--to", "clanker-1", "--body", "ok", "--reply-to", id, ...C7]);
    expect(await run(["comms", "thread", id])).toBe(0);
    expect(last()).toContain(`re ${id}\n    ok\n    not acked`);
    expect(last()).toContain("acked by clanker-c7 (on it)");
    expect(await run(["comms", "sent", ...C7])).toBe(0);
    expect(await run(["comms", "inbox", "--all", ...C7])).toBe(0);
    expect(last()).toContain("yours");
    expect(fake.slept).toEqual([]);
  });

  it("says when nothing came, or nothing was sent, and refuses what it can't do", async () => {
    const { run, last } = cli({ clock: [0, 0, 2000] });
    expect(await run(["comms", "wait", "--timeout", "1", "--every", "1", ...C7])).toBe(1);
    expect(last()).toBe("dalbo: no message in 2s");
    expect(await run(["comms", "sent", ...C7])).toBe(0);
    expect(last()).toBe("dalbo: nothing sent");
    expect(await run(["comms", "wait", "--timeout", "soon", ...C7])).toBe(2);
    expect(await run(["comms", "shout"])).toBe(2);
    expect(await run(["comms"])).toBe(2);
    expect(await run(["comms", "thread", "nope"])).toBe(2);
    expect(await run(["comms", "inbox"])).toBe(2);
    expect(await run(["comms", "thread"])).toBe(2);
    expect(await run(["release", ...C7])).toBe(2);
  });
});

describe("dalbo slots, claim and release", () => {
  it("sets slots, claims, waits, and releases", async () => {
    const { run, last } = cli();
    expect(await run(["slots"])).toBe(0);
    expect(last()).toBe("dalbo: no slots or locks");
    expect(await run(["slots", "set", "run", "2", "--note", "heavy", ...ONE])).toBe(0);
    expect(await run(["claim", "run", "--note", "e2e", ...ONE])).toBe(0);
    const id = /claimed run (\S+);/u.exec(last())?.[1] ?? "";
    expect(last()).toBe(`dalbo: claimed run ${id}; give it back with: dalbo release run`);
    await run(["claim", "run", ...C7]);
    expect(await run(["claim", "run", "--wait", "--timeout", "0", ...as3()])).toBe(1);
    expect(last()).toBe("dalbo: run is full, held by clanker-1, clanker-c7");
    expect(await run(["slots"])).toBe(0);
    expect(last()).toMatch(
      new RegExp(
        `^run  2 slots, 2 held\n    held by ${id} clanker-1 \\(e2e\\)\n    held by \\S{8} clanker-c7$`,
        "u",
      ),
    );
    expect(await run(["release", id, ...ONE])).toBe(0);
    expect(last()).toBe(`dalbo: released ${id}`);
  });

  it("shows a lock, takes a waiter who gave up out of line, and refuses bad options", async () => {
    // The waiter gives up after its second (1s), and leaves the line on record.
    const { run, last } = cli({ alive: [4242], clock: [0, 0, 0, 0, 0, 0, 0, 1000, 500] });
    await run(["claim", "deploy", ...ONE]);
    expect(await run(["claim", "deploy", "--wait", "--timeout", "1", ...C7])).toBe(1);
    expect(await run(["slots"])).toBe(0);
    expect(last()).toMatch(
      /^deploy {2}lock \(named only by its claims\), 1 held\n {4}held by \S+ clanker-1$/u,
    );
    expect(await run(["claim", "deploy", "--for", "soon", ...ONE])).toBe(2);
    expect(await run(["release", "deploy", ...C7])).toBe(2);
  });
});

const as3 = () => ["--author", "clanker-3"];
