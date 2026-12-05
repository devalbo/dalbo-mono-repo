import { TEAM_TABLES } from "./teamTables.ts";
import { sql } from "drizzle-orm";
import { check, index, sqliteTable, text } from "drizzle-orm/sqlite-core";
import { allText, oneOf, oneOfOrNull, textOrNull } from "./columns.ts";
import {
  AGENT_STATES,
  CONFIDENCES,
  LINK_ACTIONS,
  LINK_KINDS,
  RISKS,
  ROLE_ACTIONS,
  SLICE_STATES,
  VERDICTS,
} from "./coordSchema.ts";

/**
 * The SQLite tables for the coordination facts (coordSchema.ts). Every field is text, so each
 * table's CHECKs are: text that isn't empty, null only where the fact allows it, and the enums.
 */
export const slice = sqliteTable(
  "slice",
  {
    id: text().primaryKey(),
    author: text(),
    repo: text().notNull(),
    slice: text().notNull(),
    name: text().notNull(),
    parent: text(),
    plan: text(),
    at: text().notNull(),
  },
  (t) => [
    check("slice_texts", allText([t.id, t.repo, t.slice, t.name, t.at])),
    check("slice_author", textOrNull(t.author)),
    check("slice_parent", textOrNull(t.parent)),
    check("slice_plan", textOrNull(t.plan)),
    index("slice_by_slice").on(t.slice),
  ],
);

export const sliceUpdate = sqliteTable(
  "slice_update",
  {
    id: text().primaryKey(),
    author: text(),
    repo: text().notNull(),
    slice: text().notNull(),
    state: text({ enum: SLICE_STATES }),
    owner: text(),
    note: text(),
    at: text().notNull(),
  },
  (t) => [
    check("slice_update_texts", allText([t.id, t.repo, t.slice, t.at])),
    check("slice_update_author", textOrNull(t.author)),
    check("slice_update_state", oneOfOrNull(t.state, SLICE_STATES)),
    check("slice_update_owner", textOrNull(t.owner)),
    check("slice_update_note", textOrNull(t.note)),
    index("slice_update_by_slice").on(t.slice),
  ],
);

export const sliceLink = sqliteTable(
  "slice_link",
  {
    id: text().primaryKey(),
    author: text(),
    repo: text().notNull(),
    slice: text().notNull(),
    kind: text({ enum: LINK_KINDS }).notNull(),
    target: text().notNull(),
    action: text({ enum: LINK_ACTIONS }).notNull(),
    at: text().notNull(),
  },
  (t) => [
    check("slice_link_texts", allText([t.id, t.repo, t.slice, t.target, t.at])),
    check("slice_link_author", textOrNull(t.author)),
    check("slice_link_kind", oneOf(t.kind, LINK_KINDS)),
    check("slice_link_action", oneOf(t.action, LINK_ACTIONS)),
    index("slice_link_by_slice").on(t.slice),
  ],
);

export const roadmapPlaced = sqliteTable(
  "roadmap_placed",
  {
    id: text().primaryKey(),
    author: text(),
    repo: text().notNull(),
    slice: text().notNull(),
    before: text(),
    at: text().notNull(),
  },
  (t) => [
    check("roadmap_placed_texts", allText([t.id, t.repo, t.slice, t.at])),
    check("roadmap_placed_author", textOrNull(t.author)),
    check("roadmap_placed_before", textOrNull(t.before)),
  ],
);

export const agentState = sqliteTable(
  "agent_state",
  {
    id: text().primaryKey(),
    author: text(),
    repo: text().notNull(),
    agent: text().notNull(),
    state: text({ enum: AGENT_STATES }).notNull(),
    slice: text(),
    branch: text(),
    note: text(),
    at: text().notNull(),
  },
  (t) => [
    check("agent_state_texts", allText([t.id, t.repo, t.agent, t.at])),
    check("agent_state_author", textOrNull(t.author)),
    check("agent_state_state", oneOf(t.state, AGENT_STATES)),
    check("agent_state_slice", textOrNull(t.slice)),
    check("agent_state_branch", textOrNull(t.branch)),
    check("agent_state_note", textOrNull(t.note)),
    index("agent_state_by_agent").on(t.agent),
  ],
);

export const role = sqliteTable(
  "role",
  {
    id: text().primaryKey(),
    author: text(),
    agent: text().notNull(),
    role: text().notNull(),
    action: text({ enum: ROLE_ACTIONS }).notNull(),
    at: text().notNull(),
  },
  (t) => [
    check("role_texts", allText([t.id, t.agent, t.role, t.at])),
    check("role_author", textOrNull(t.author)),
    check("role_action", oneOf(t.action, ROLE_ACTIONS)),
  ],
);

export const handOff = sqliteTable(
  "hand_off",
  {
    id: text().primaryKey(),
    author: text(),
    repo: text().notNull(),
    branch: text().notNull(),
    head: text().notNull(),
    risk: text({ enum: RISKS }).notNull(),
    slice: text(),
    note: text(),
    check: text().notNull(),
    words: text(),
    tests: text(),
    mergeNote: text(),
    at: text().notNull(),
  },
  (t) => [
    check("hand_off_texts", allText([t.id, t.repo, t.branch, t.head, t.check, t.at])),
    check("hand_off_author", textOrNull(t.author)),
    check("hand_off_risk", oneOf(t.risk, RISKS)),
    check("hand_off_slice", textOrNull(t.slice)),
    check("hand_off_note", textOrNull(t.note)),
    check("hand_off_words", textOrNull(t.words)),
    check("hand_off_tests", textOrNull(t.tests)),
    check("hand_off_merge_note", textOrNull(t.mergeNote)),
  ],
);

export const verdict = sqliteTable(
  "verdict",
  {
    id: text().primaryKey(),
    author: text(),
    handOff: text().notNull(),
    commit: text().notNull(),
    verdict: text({ enum: VERDICTS }).notNull(),
    note: text(),
    at: text().notNull(),
  },
  (t) => [
    check("verdict_texts", allText([t.id, t.handOff, t.commit, t.at])),
    check("verdict_author", textOrNull(t.author)),
    check("verdict_verdict", oneOf(t.verdict, VERDICTS)),
    check("verdict_note", textOrNull(t.note)),
    index("verdict_by_hand_off").on(t.handOff),
  ],
);

export const message = sqliteTable(
  "message",
  {
    id: text().primaryKey(),
    author: text(),
    from: text().notNull(),
    to: text().notNull(),
    slice: text(),
    replyTo: text(),
    body: text().notNull(),
    at: text().notNull(),
  },
  (t) => [
    check("message_texts", allText([t.id, t.from, t.to, t.body, t.at])),
    check("message_author", textOrNull(t.author)),
    check("message_slice", textOrNull(t.slice)),
    check("message_reply_to", textOrNull(t.replyTo)),
    index("message_by_to").on(t.to),
  ],
);

export const ack = sqliteTable(
  "ack",
  {
    id: text().primaryKey(),
    author: text(),
    message: text().notNull(),
    by: text().notNull(),
    note: text(),
    at: text().notNull(),
  },
  (t) => [
    check("ack_texts", allText([t.id, t.message, t.by, t.at])),
    check("ack_author", textOrNull(t.author)),
    check("ack_note", textOrNull(t.note)),
    index("ack_by_message").on(t.message),
  ],
);

export const belief = sqliteTable(
  "belief",
  {
    id: text().primaryKey(),
    author: text(),
    repo: text().notNull(),
    key: text().notNull(),
    section: text(),
    statement: text(),
    confidence: text({ enum: CONFIDENCES }),
    checked: text(),
    seen: text(),
    depends: text(),
    at: text().notNull(),
  },
  (t) => [
    check("belief_texts", allText([t.id, t.repo, t.key, t.at])),
    check("belief_checked", textOrNull(t.checked)),
    check("belief_seen", textOrNull(t.seen)),
    check("belief_depends", textOrNull(t.depends)),
    check(
      "belief_verified_checked",
      sql`${t.confidence} NOT IN ('verified', 'verified-negative') OR ${t.checked} IS NOT NULL`,
    ),
    check("belief_author", textOrNull(t.author)),
    check("belief_section", textOrNull(t.section)),
    check("belief_statement", textOrNull(t.statement)),
    check("belief_confidence", oneOfOrNull(t.confidence, CONFIDENCES)),
    check("belief_dropped", sql`(${t.statement} IS NULL) = (${t.confidence} IS NULL)`),
    index("belief_by_repo").on(t.repo, t.key),
  ],
);

/** Each coordination fact type's table. */
export const COORD_TABLES = {
  ...TEAM_TABLES,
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
