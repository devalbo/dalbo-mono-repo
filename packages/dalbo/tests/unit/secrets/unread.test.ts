import { describe, expect, it } from "vitest";
import type { z } from "zod";
import "../../../src/cli/commands.ts";
import { type CommandLine, commandLineSchema } from "../../../src/cli/words.ts";
import { scrubLine } from "../../../src/recording/scrub.ts";
import { joined, wsAt } from "dalbo-facts/shared-test";

const line = (text: z.input<typeof commandLineSchema>): CommandLine =>
  scrubLine(commandLineSchema.parse(text));

/** Each option whose value can be kept in a command dalbo couldn't read, its command, and a value its brand takes. */
type Typed = z.input<typeof commandLineSchema>;

const KEPT_PLACES: readonly (readonly [Typed, Typed, Typed])[] = [
  ["slices", "--owner", "cl-vk7"],
  ["slices", "--author", "cl-vk7"],
  ["slices", "--asked-by", "cl-vk7"],
  ["slice set slice-012a", "--state", "building"],
  ["usage", "--agent", "cl-vk7"],
  ["usage", "--since", "2026-12-14"],
  ["slice add", "--parent", "slice-012a"],
  ["slice add", "--purpose", "verification"],
  ["slice start slice-012a", "--short", "vk7"],
  ["slice start slice-012a", "--onto", "main"],
  ["facts migrate", "--reviewed", "d4805e1"],
  ["relay", "--port", "4398"],
];

const SECRETS = [
  `ghp_${"A".repeat(36)}`,
  wsAt(joined("u", ":", "p@h:9/")),
  joined("A", "KIAIOSFODNN7EXAMPLE"),
];

describe("a value in a command dalbo couldn't read (slice-012a, A5)", () => {
  it("is kept where its option's brand takes it", () => {
    // Act, Assert
    for (const [command, option, value] of KEPT_PLACES) {
      expect(line(`dalbo ${command} ${option} ${value} --nosuch`)).toContain(
        `${option} ${value} --nosuch`,
      );
      expect(line(`dalbo ${command} ${option}=${value} --nosuch`)).toContain(
        `${option}=${value} --nosuch`,
      );
    }
  });

  it("is withheld when it's a secret, at every place a value can be kept (cl-rp1's landing 1)", () => {
    // Act, Assert
    for (const [command, option] of KEPT_PLACES) {
      for (const secret of SECRETS) {
        const kept = line(`dalbo ${command} ${option} ${secret} --nosuch`);
        expect(kept).toContain(`${option} <withheld> --nosuch`);
        expect(kept).not.toContain(secret);
        expect(line(`dalbo ${command} ${option}=${secret} --nosuch`)).toContain(
          `${option}=<withheld> --nosuch`,
        );
      }
    }
  });

  it("is never kept after a free-text option, whatever it is", () => {
    // Act, Assert
    for (const option of ["--note", "--because", "--title", "--name"]) {
      expect(line(`dalbo slices ${option} cl-vk7 --nosuch`)).toBe(
        `dalbo slices ${option} <withheld> --nosuch`,
      );
    }
  });
});
