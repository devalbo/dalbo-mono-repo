import { describe, expect, it } from "vitest";
import type { z } from "zod";
import { COMMANDS } from "#src/cli/commands.ts";
import { type CommandLine, commandLineSchema } from "#src/cli/words.ts";
import { scrubLine, WITHHELD } from "#src/recording/scrub.ts";
import { joined } from "dalbo-facts/shared-test";
import { RELAY } from "./given.ts";

/** A secret never kept in a command's record (slice-012a, Design 1): in a block. */

/** A line kept, scrubbed. */
const line = (text: z.input<typeof commandLineSchema>): CommandLine =>
  scrubLine(commandLineSchema.parse(text));

describe("a block's lines, each judged as its own (Design 1, In a block)", () => {
  it("judges a dalbo line as its command, not read", () => {
    expect(COMMANDS.length).toBeGreaterThan(0);
    expect(line("dalbo slices --rely hunter2")).toBe(`dalbo slices --rely ${WITHHELD}`);
    expect(line(joined("pnpm dalbo slices --owner devalbo --relay w", "s://x"))).toBe(
      `pnpm dalbo slices --owner devalbo --relay "${RELAY}"`,
    );
    expect(line("dablo slices --rely hunter2")).toBe(`${WITHHELD} --rely ${WITHHELD}`);
  });

  it("reads a line Optique reads as read, once scrubbed too, so twice is once", () => {
    const once = line(joined("dalbo slice set slice-012a --relay w", "s://localhost:4000/"));
    expect(once).toBe(`dalbo slice set slice-012a --relay "${RELAY}"`);
    expect(line(once)).toBe(once);
    const inline = line(joined("dalbo slice set slice-012a --relay=w", "s://localhost:4000/"));
    expect(line(inline)).toBe(inline);
    const named = line(joined("dalbo slices --because t", "oken:abc123"));
    expect(named).toBe('dalbo slices --because "token:<withheld: a named secret>"');
    expect(line(named)).toBe(named);
  });
});

describe("a block's lines that aren't dalbo's, or can't be read (Design 1, In a block)", () => {
  it("judges git, echo and cd by shape alone", () => {
    expect(line('git commit -m "--rely hunter2"')).toBe('git commit -m "--rely hunter2"');
    expect(line(joined("git commit -m p", "assword=x"))).toBe(
      'git commit -m "password=<withheld: a named secret>"',
    );
    expect(line("echo --rely hunter2")).toBe("echo --rely hunter2");
  });

  it("puts a line with a quote left open as redacted, whole", () => {
    expect(line('dalbo slices "open')).toBe(WITHHELD);
  });
});
