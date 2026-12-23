import { workspaceConfigAt } from "../../src/workspace/workspaceConfig.ts";
import { PAGES } from "../../src/pages/pagesMade.ts";
import {
  JSON_ROOT,
  jsonStorageOf,
  type PagesGiven,
  pagePortsOf,
} from "dalbo-store-json/shared-test";

/** The JSON store in memory as dalbo opens it, with dalbo's pages and the workspace's flags (slice-031b). */

export const DALBOS: PagesGiven = {
  pages: PAGES,
  flags: (ops) => workspaceConfigAt(ops, JSON_ROOT).featureFlags,
};
export const jsonStorage = () => jsonStorageOf(DALBOS);
export const pagePortsOver = pagePortsOf(DALBOS);
