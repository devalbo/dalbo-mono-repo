import { describe, expect, it } from "vitest";
import { repoSchema } from "dalbo-facts";
import type { BackupOf } from "#src/facts/layout/backup.ts";
import { REWRITER } from "#tests/helpers/older/oldMessages.ts";
import { versionOnes } from "#tests/unit/facts/layout/version/seen.ts";
import { freshFolder, realFacts } from "./given.ts";

const OF: BackupOf = { repo: repoSchema.parse("dalbo-mono-repo"), id: null, store: "sqlite" };

describe("factsOver, for a facts migrate that stopped (slice-062, Design 6)", () => {
  it("asks SQLite's own file for its list, and a stopped run's backup of it", async () => {
    // Arrange
    const folder = freshFolder();
    const facts = realFacts();
    const stopped = { of: OF, at: versionOnes("second"), by: REWRITER };

    // Act
    const [kept] = facts.inFolder(folder);
    const list = await kept?.list?.listFound();
    const backup = await facts.stoppedBackup(folder, stopped);

    // Assert
    expect(list).toStrictEqual({ is: "no-file" });
    expect(backup).toBeNull();
  });
});
