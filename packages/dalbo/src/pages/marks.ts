import { defaultBranded, type Inferred } from "dalbo-brands";
import { z } from "zod";
import type { Agent } from "dalbo-facts";

/**
 * Each agent's mark, stubbed (slice-012c, Design 2; devalbo, 2026-12-16: "let's stub in a hash
 * color and icon for each clanker so we at least stub in something for clanker ID uniqueness"): an
 * icon and a colour from its canonical name's hash, so a page shows a message's source at a glance.
 * The colour is for a renderer that shows one (item 28); a markdown page shows the icon. A clash,
 * when the agents grow, is said by the test over this repo's, and the workspace config (item 148)
 * will override either.
 */

export const agentIconSchema = defaultBranded("AgentIcon", z.string()).schema();

export const hexColorSchema = defaultBranded(
  "HexColor",
  z.string().regex(/^#[0-9a-f]{6}$/u, "a colour is # and six lowercase hex digits"),
).schema();
export type HexColor = Inferred<typeof hexColorSchema>;

/** An agent's mark: its icon and its colour. */
export const markSchema = z.strictObject({ icon: agentIconSchema, color: hexColorSchema });
export type Mark = z.infer<typeof markSchema>;

/** The icons an agent's mark is picked from, by its name's hash. */
const ICONS = [
  "🦊",
  "🐙",
  "🦉",
  "🐝",
  "🦀",
  "🐢",
  "🦋",
  "🐳",
  "🦔",
  "🐧",
  "🦜",
  "🐞",
  "🦎",
  "🐌",
  "🦩",
  "🐿️",
  "🦭",
  "🐠",
  "🦡",
] as const;

const nameHashSchema = defaultBranded("AgentNameHash", z.int().nonnegative()).schema();
type NameHash = Inferred<typeof nameHashSchema>;

/** FNV-1a's 32 bits over the name's UTF-8: the same in a browser and in Node, no crypto needed. */
const hashOf = (agent: Agent): NameHash =>
  nameHashSchema.parse(
    [...new TextEncoder().encode(agent)].reduce(
      (hash, byte) => Math.imul(hash ^ byte, 0x01_00_01_93) >>> 0,
      0x81_1c_9d_c5,
    ),
  );

const SATURATION = 0.6;
const LIGHTNESS = 0.45;
const REACH = SATURATION * Math.min(LIGHTNESS, 1 - LIGHTNESS);

/** Its hue's colour, at a saturation and lightness either a light or a dark page shows (HSL to RGB). */
const colorOf = (hash: NameHash): HexColor => {
  const hue = hash % 360;
  const channels = [0, 8, 4].map((n) => {
    const k = (n + hue / 30) % 12;
    const value = LIGHTNESS - REACH * Math.max(-1, Math.min(k - 3, 9 - k, 1));
    return Math.round(value * 255)
      .toString(16)
      .padStart(2, "0");
  });
  return hexColorSchema.parse(`#${channels.join("")}`);
};

/** An agent's mark, from its canonical name: the icon its hash picks, and its hash's hue. */
export const markOf = (agent: Agent): Mark => {
  const hash = hashOf(agent);
  return { icon: agentIconSchema.parse(ICONS[hash % ICONS.length]), color: colorOf(hash) };
};
