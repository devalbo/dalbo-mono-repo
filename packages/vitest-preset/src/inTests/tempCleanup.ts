import { afterAll } from "vitest";
import { removeTempFolders, removeWhole } from "./tempFolders.ts";

/** In every kind's run, each test file's temp folders removed at its end (slice-022a, A13). */
afterAll(() => {
  removeTempFolders(removeWhole);
});
