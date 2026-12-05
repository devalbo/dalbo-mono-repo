import { describe, expect, it } from "vitest";
import { COMMANDS, runCli } from "../../../src/cli/main.ts";
import { coordContext, HERE } from "../../helpers/coord.ts";

/**
 * Each command line dalbo takes, in each of its forms, as it would be typed with what it needs.
 * Every command must be here: a new one fails the first test until it's added.
 */
const FORMS: Readonly<Record<string, readonly (readonly string[])[]>> = {
  all: [["all"]],
  run: [["run", "lint"]],
  record: [["record"]],
  facts: [
    ["facts", "list"],
    ["facts", "write", "--json", "[]"],
  ],
  runs: [["runs"]],
  smells: [["smells"]],
  relay: [["relay"]],
  times: [["times"]],
  verdict: [["verdict"]],
  exceptions: [["exceptions"]],
  hooks: [["hooks", "install"]],
  skills: [["skills", "install"]],
  candidate: [["candidate", "--message", "m", "feature"]],
  land: [["land"]],
  report: [
    ["report", "runs"],
    ["report", "schema", "runs"],
  ],
  status: [["status"]],
  slice: [
    ["slice", "add", "--name", "n"],
    ["slice", "assign", "slice-001", "clanker-c7"],
    ["slice", "set", "slice-001", "--state", "planned"],
    ["slice", "link", "slice-001", "--affects", "dalbo"],
    ["slice", "place", "slice-001"],
  ],
  slices: [["slices"]],
  roadmap: [["roadmap"]],
  next: [["next"]],
  area: [["area", "set", "dalbo", "--project", "dalbo"]],
  areas: [["areas"]],
  comms: [
    ["comms", "send", "--to", "all", "--body", "b"],
    ["comms", "ack", "m1"],
    ["comms", "inbox"],
    ["comms", "sent"],
    ["comms", "thread", "m1"],
    ["comms", "wait"],
  ],
  role: [["role", "grant", "clanker-c7", "reviewer"]],
  agent: [["agent", "set", "--state", "idle"]],
  agents: [["agents"]],
  handoff: [["handoff", "--risk", "low"]],
  review: [["review", "h1", "--verdict", "approved"]],
  handoffs: [["handoffs"]],
  slots: [["slots"], ["slots", "set", "run", "2"], ["slots", "categories"]],
  claim: [["claim", "run"]],
  release: [["release", "run"]],
  belief: [
    ["belief", "set", "k", "--statement", "s", "--confidence", "verified"],
    ["belief", "refresh", "k"],
    ["belief", "drop", "k"],
  ],
  beliefs: [["beliefs"]],
  profile: [["profile", "set", "--purpose", "p"]],
  profiles: [["profiles"]],
  renew: [["renew", "run"]],
};

const BOGUS = "--no-such-option";

describe("every command reads only its own words", () => {
  it("has a form for every command dalbo takes", () => {
    expect(Object.keys(FORMS).toSorted()).toEqual([...COMMANDS].toSorted());
  });

  it.each(Object.values(FORMS).flat())(
    "refuses %j with an option it doesn't take, by name, and runs nothing",
    async (...line) => {
      const fake = coordContext();
      const code = await runCli(fake.ctx, [...line, BOGUS, "--author", "clanker-1"], HERE);
      expect(code).toBe(2);
      expect(fake.printed[0]).toContain(BOGUS);
      expect(fake.streamed).toEqual([]);
      expect(fake.repo.writes).toEqual([]);
    },
  );
});
