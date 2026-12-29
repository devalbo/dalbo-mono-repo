import { appendFileSync } from "node:fs";
import promises from "node:fs/promises";
import { syncBuiltinESMExports } from "node:module";
import type { FilePath } from "dalbo-facts";
import { onTestFinished, vi } from "vitest";

/** The file really written before each read of it, so no two are the same; till it's let be. */
export const beingWritten = (file: FilePath): (() => void) => {
  const { readFile } = promises;
  const spied = vi.spyOn(promises, "readFile").mockImplementation((path, how) => {
    if (path === file) appendFileSync(file, "x");
    return readFile(path, how);
  });
  syncBuiltinESMExports();
  const letBe = () => {
    spied.mockRestore();
    syncBuiltinESMExports();
  };
  onTestFinished(letBe);
  return letBe;
};
