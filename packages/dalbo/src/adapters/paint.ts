import { styleText } from "node:util";
import { createMessageFormatter } from "@optique/core/message";
import type { TerminalFormatter, TerminalTheme } from "@optique/core/terminal";
import { shownWords, type ShownWords } from "dalbo-brands";
import { type TerminalWidth, terminalWidthSchema } from "#src/pages/views/view.contract.ts";
import type { EnvValue, Paint, Say, Style } from "./ports.ts";

/**
 * dalbo's words styled for a terminal (slice-002a1's plan, Design 3; no dependency for it): ids,
 * states, people's own words, dalbo's notes on what's wrong, and the maintainer's commands, each
 * set apart from dalbo's plain lines. Tried with devalbo, 2026-12-06: "this is OK to start... it can
 * always be tweaked later". One table of styles serves both Node's `util.styleText` (`paint`) and
 * Optique's messages (`say`, Design 13), and one test says whether to color, so color has one
 * source (cl-albo1, 2026-12-06).
 */

/** The colors dalbo uses, by Optique's names. */
type Color = "cyan" | "magenta" | "green" | "yellow" | "blue" | "brightBlack";

/** A style, in Optique's terms (a `TerminalStyle`), cut to what dalbo uses. */
interface Styled {
  readonly foreground?: Color;
  readonly bold?: boolean;
  readonly dim?: boolean;
  readonly italic?: boolean;
}

/** How a terminal shows each kind of words: the one table. */
const STYLES: Readonly<Record<Style, Styled>> = {
  id: { bold: true, foreground: "cyan" },
  free: { italic: true },
  trouble: { foreground: "magenta" },
  command: { foreground: "green" },
  value: { bold: true },
  option: { foreground: "cyan" },
  planned: { foreground: "yellow" },
  backlog: { dim: true },
  building: { foreground: "blue" },
  "landed-on-parent": { foreground: "green" },
  "landed-on-main": { foreground: "green" },
  dropped: { foreground: "brightBlack" },
};

/** Node's name for each color. */
const NODE_COLOR: Readonly<Record<Color, NodeFormat>> = {
  cyan: "cyan",
  magenta: "magenta",
  green: "green",
  yellow: "yellow",
  blue: "blue",
  brightBlack: "gray",
};

type NodeFormat = Exclude<Parameters<typeof styleText>[0], readonly unknown[]>;

/** What a style may be beside its color, in the order Node is given them. */
const ATTRIBUTES: readonly Extract<NodeFormat, keyof Styled>[] = ["bold", "dim", "italic"];

/** A style as `util.styleText` takes it: its attributes, then its color. */
const nodeFormat = (style: Styled): readonly NodeFormat[] => [
  ...ATTRIBUTES.filter((attribute) => style[attribute] === true),
  ...(style.foreground === undefined ? [] : [NODE_COLOR[style.foreground]]),
];

/** Text in a style, on a terminal. */
const styled = (style: Style, text: ShownWords): ShownWords =>
  shownWords(styleText(nodeFormat(STYLES[style]), text, { validateStream: false }));

/** Optique's leaves in dalbo's styles: a value found, an option, a command to run. */
const leaf =
  (style: Style): TerminalFormatter =>
  (_term, context) => ({
    type: "style",
    style: STYLES[style],
    children: [{ type: "text", text: context.text }],
  });

const THEME: TerminalTheme = {
  value: leaf("value"),
  values: leaf("value"),
  optionName: leaf("option"),
  optionNames: leaf("option"),
  commandLine: leaf("command"),
};

/** Whether to color: on a terminal, unless `NO_COLOR` is set to anything (no-color.org). */
export const colorWanted = (terminal: boolean, noColor: EnvValue | null): boolean =>
  terminal && noColor === null;

/** A terminal's columns, to wrap messages to and for a grid; none off a terminal, nor on one that says it has none. */
export const widthWanted = (terminal: boolean, columns: unknown): TerminalWidth | null =>
  terminal ? (terminalWidthSchema.safeParse(columns).data ?? null) : null;

/** Words styled for a terminal when `colored`; as they are when not. */
export const paintFor =
  (colored: boolean): Paint =>
  (style, words) =>
    colored ? styled(style, words) : words;

/** The codes that turn `style` on, for Optique to put back after each of its resets. */
const openingOf = (style: Style): ShownWords =>
  shownWords(styled(style, shownWords("\u0000")).split("\u0000", 1).join(""));

/**
 * Optique's messages in dalbo's styles, when `colored`, and wrapped to `width` columns when there
 * is one (a terminal's); plain and unwrapped when not. Values aren't quoted: dalbo's words read as
 * they did before they were messages. `within` styles the whole, its style put back after each of
 * the message's own.
 */
export const sayFor = (colored: boolean, width: TerminalWidth | null): Say => {
  const format = createMessageFormatter(THEME);
  return (message, options) => {
    const { initialWidth = 0, margin = 0, within = null } = options ?? {};
    const formatted = format(message, {
      quotes: false,
      colors: colored,
      initialWidth,
      ...(width === null ? {} : { maxWidth: width - margin }),
    });
    if (within === null || !colored) {
      return shownWords(formatted);
    }
    const kept = formatted.replaceAll("\u001B[0m", `\u001B[0m${openingOf(within)}`);
    return styled(within, shownWords(kept));
  };
};
