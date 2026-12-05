import { z } from "zod";

/**
 * The coordination facts: slices, agents, roles, hand-offs, verdicts and messages. Like every
 * fact, each is written once and never changed: a change is a new fact with its time (`at`), and
 * the current state is the latest. So nothing a coordinator decided is lost when it's changed, and
 * two agents writing at once both land.
 *
 * Every field is text (or null), so the stores need no conversions; a yes/no is an enum (`add` or
 * `remove`, `grant` or `revoke`).
 */
const text = z.string().min(1);
const at = z.iso.datetime();

/**
 * A slice's id, whole: `slice-` and three digits (or more), then a level for each step down,
 * alternating one letter and one number, a letter first (`slice-273c2a`; devalbo, 2026-12-05).
 * A number level never starts with 0. Only this shape: an id with two letters together
 * (`slice-007ab`), the scheme before it, is refused. Groups: the top-level number, then the levels below it. The rest of what an
 * id means (its parent, its depth, its next child) is in commands/sliceIds.ts.
 */
export const SLICE_ID = /^slice-(\d{3,})((?:[a-z](?:[1-9]\d*[a-z])*(?:[1-9]\d*)?)?)$/u;

export const sliceIdSchema = z
  .string()
  .regex(
    SLICE_ID,
    "a slice id is slice- and three digits, then a level per step down, alternating a letter and a number (slice-273, slice-273c, slice-273c2)",
  );

/**
 * The repo a fact is about: its moniker, the root package.json's `name` (or, without one, the start
 * of the repo's first commit). A store can then hold several repos' facts and keep them apart.
 */
export const repoSchema = z
  .string()
  .regex(/^[a-z0-9@][a-z0-9@._/~-]{0,99}$/u, "a repo is a package name or a commit's start");

/** An agent's name, as `--author` gives it. */
export const agentSchema = z
  .string()
  .regex(/^[a-z0-9][a-z0-9-]{0,30}$/u, "an agent is lowercase letters, digits and dashes");

export const SLICE_STATES = [
  "planned",
  "backlog",
  "building",
  "handed-off",
  "in-review",
  "completed",
  "dropped",
] as const;

export const AGENT_STATES = [
  "building",
  "quick-running",
  "handed-off",
  "in-review",
  "paused",
  "idle",
] as const;

export const LINK_KINDS = ["waits-on", "affects"] as const;
export const LINK_ACTIONS = ["add", "remove"] as const;
export const ROLE_ACTIONS = ["grant", "revoke"] as const;
export const RISKS = ["low", "medium", "high"] as const;
export const VERDICTS = ["approved", "changes-requested", "rejected"] as const;

/**
 * How sure an agent is of a belief (docs/beliefs-guide.md): it checked (`verified`, or
 * `verified-negative` for an absence), was told (`reported`), or inferred it (`assumed`). Whether it
 * still holds isn't a confidence: it's shown from what has happened since (design/014).
 */
export const CONFIDENCES = ["verified", "verified-negative", "reported", "assumed"] as const;

/** The confidences that claim an observation, so must say how it was checked. */
export const VERIFIED = ["verified", "verified-negative"] as const;

/**
 * One thing a belief rests on: a branch or a file (pinned to the commit it was at when the belief
 * was stated), a slot, or another belief.
 */
export const DEPENDENCY = /^(?:(?:branch|path):[^\s@]+@[0-9a-f]{1,40}|(?:slot|belief):\S+)$/u;
const repo = repoSchema;

/** A slice: its name, its parent (for a sub-slice) and its plan. Defined again to change them. */
const slice = z.strictObject({
  repo,
  slice: sliceIdSchema,
  name: text,
  parent: sliceIdSchema.nullable(),
  /** The plan's path in the repo (`docs/plans/slice-283-x.md`), or null before there is one. */
  plan: text.nullable(),
  at,
});

/** A change to a slice: its state, its owner, or both, with a note. Null leaves one as it was. */
const sliceUpdate = z.strictObject({
  repo,
  slice: sliceIdSchema,
  state: z.enum(SLICE_STATES).nullable(),
  owner: agentSchema.nullable(),
  note: text.nullable(),
  at,
});

/** What a slice waits on (another slice, or anything) or affects (a package), added or removed. */
const sliceLink = z.strictObject({
  repo,
  slice: sliceIdSchema,
  kind: z.enum(LINK_KINDS),
  target: text,
  action: z.enum(LINK_ACTIONS),
  at,
});

/** A slice placed on the roadmap (the ordered slices): before another, or last (`before: null`). */
const roadmapPlaced = z.strictObject({
  repo,
  slice: sliceIdSchema,
  before: sliceIdSchema.nullable(),
  at,
});

/** What an agent is doing, and in which repo: its state, and the slice and branch it's on. */
const agentState = z.strictObject({
  repo,
  agent: agentSchema,
  state: z.enum(AGENT_STATES),
  slice: sliceIdSchema.nullable(),
  branch: text.nullable(),
  note: text.nullable(),
  at,
});

/** An area a clanker is concerned with: a package or a path in the repo (`packages/dalbo`, `docs/`). */
export const AREA = /^[^\s]+$/u;

/**
 * A clanker's profile in a repo: what it's for, and the areas it's concerned with. Its roles are
 * `role` facts. A clanker writes beliefs only once it has one. Set again to change it.
 */
const profile = z.strictObject({
  repo,
  agent: agentSchema,
  purpose: text,
  /** Its areas of concern, space-separated: packages or paths. */
  areas: z
    .string()
    .refine(
      (value) => value.split(" ").every((each) => AREA.test(each)),
      "areas are packages or paths, space-separated",
    )
    .nullable(),
  at,
});

/** An area's name: lowercase letters, digits and dashes (`dalbo`, `site`, `docs`). */
export const areaNameSchema = z
  .string()
  .regex(/^[a-z0-9][a-z0-9-]{0,62}$/u, "an area is lowercase letters, digits and dashes");

/** Space-separated words, each with no spaces: an area's projects, or its paths. */
const words = (what: string) =>
  z
    .string()
    .refine(
      (value) => value.split(" ").every((each) => AREA.test(each)),
      `${what}, space-separated`,
    )
    .nullable();

/**
 * An area of code (design/015): named, made of moon projects and folders, with at most one
 * principal clanker. A file's area is the most specific match, worked out when reading. Defined
 * again to redraw it.
 */
const area = z.strictObject({
  repo,
  area: areaNameSchema,
  projects: words("projects are moon project ids"),
  paths: words("paths are folders in the repo"),
  principal: agentSchema.nullable(),
  note: text.nullable(),
  at,
});

/** A role given to an agent, or taken away: coordinator, reviewer, an area's owner. Recorded only. */
const role = z.strictObject({
  agent: agentSchema,
  role: text,
  action: z.enum(ROLE_ACTIONS),
  at,
});

/** A branch handed off for review and merge, at a commit, with its sender's risk. */
const handOff = z.strictObject({
  repo,
  branch: text,
  /** The head offered, by its full hash; it stays put until it lands or comes back (design/016). */
  head: text,
  risk: z.enum(RISKS),
  slice: sliceIdSchema.nullable(),
  /** What it does, and what differs from its plan. */
  note: text.nullable(),
  /** Its check: the passing `dalbo all` run at the head, by id, or `docs-only`. */
  check: text,
  /** The user's words behind its choices, quoted and dated. */
  words: text.nullable(),
  /** Tests searched for what it changes, and what ran beyond the check. */
  tests: text.nullable(),
  /** For the merge: conflicts it expects, what must land first. */
  mergeNote: text.nullable(),
  at,
});

/** A reviewer's verdict on a hand-off, on the exact commit reviewed. */
const verdict = z.strictObject({
  handOff: text,
  commit: text,
  verdict: z.enum(VERDICTS),
  note: text.nullable(),
  at,
});

/** A message from one agent to another, or to `all`; a reply names the message it answers. */
const message = z.strictObject({
  from: agentSchema,
  to: z.union([agentSchema, z.literal("all")]),
  slice: sliceIdSchema.nullable(),
  replyTo: text.nullable(),
  body: text,
  at,
});

/** A message acknowledged by its reader, with a note (a branch, an estimate) if any. */
const ack = z.strictObject({
  message: text,
  by: agentSchema,
  note: text.nullable(),
  at,
});

/**
 * What an agent believes about a repo now (only ever kept as facts): one statement per `key`,
 * under a `section`, with how sure it is. The latest per repo and key holds; a null statement (and
 * confidence) drops the belief.
 */
const belief = z.strictObject({
  repo,
  key: z
    .string()
    .regex(/^[a-z0-9][a-z0-9-]{0,62}$/u, "a key is lowercase letters, digits and dashes"),
  section: text.nullable(),
  statement: text.nullable(),
  confidence: z.enum(CONFIDENCES).nullable(),
  /** How it was observed, in words or as the command run; a verified belief must say. */
  checked: text.nullable(),
  /** The values seen, so a later look can compare them: a head, a pid, a version. */
  seen: text.nullable(),
  /** What it rests on, space-separated: `branch:x@<commit> path:f@<commit> slot:r belief:k`. */
  depends: z
    .string()
    .refine(
      (value) => value.split(" ").every((each) => DEPENDENCY.test(each)),
      "depends is branch:<name>@<commit>, path:<file>@<commit>, slot:<resource> or belief:<key>, space-separated",
    )
    .nullable(),
  at,
});

export const COORD_SCHEMAS = {
  area,
  profile,
  slice,
  sliceUpdate,
  sliceLink,
  roadmapPlaced,
  agentState,
  role,
  handOff,
  verdict,
  message,
  ack,
  belief,
} as const;
