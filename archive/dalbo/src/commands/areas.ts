import { relative } from "node:path";
import type { Context } from "../adapters/ports.ts";
import type { Stored } from "../facts/schema.ts";
import { newestFirst, ofRepo, type Signed, signAndWrite } from "./coord.ts";
import { type StoreArgs, withStore } from "./facts.ts";
import { profiled } from "./profiles.ts";
import { type CommandResult, failed, succeeded } from "./result.ts";
import { findRoot, listProjects } from "./workspace.ts";

/**
 * Areas of code (design/015): named parts of the repo, made of moon projects and folders, each with
 * at most one principal clanker. What a file, a project or a task run belongs to is worked out when
 * reading, from the areas as they're drawn now.
 */

/** A folder as an area keeps it: repo-relative, ending in `/`. */
const folder = (path: string): string => (path.endsWith("/") ? path : `${path}/`);

/**
 * `dalbo area set <name> [--project p]... [--path dir/]... [--principal c] [--note …]`: an area,
 * drawn again to change it. It needs a project or a path; its principal must have a profile.
 */
export const setArea = (
  ctx: Context,
  from: string,
  args: StoreArgs,
  given: {
    readonly area?: string;
    readonly projects: readonly string[];
    readonly paths: readonly string[];
    readonly principal?: string;
    readonly note?: string;
  },
): Promise<CommandResult<Signed>> =>
  given.projects.length === 0 && given.paths.length === 0
    ? Promise.resolve(
        failed("AREA_INVALID", `area ${String(given.area)}: give it a --project or a --path`),
      )
    : signAndWrite(ctx, from, args, async ({ at, repo, store }) => {
        if (given.principal !== undefined) {
          const known = await profiled(store, repo, given.principal);
          if (!known.success) {
            return known;
          }
        }
        return succeeded({
          type: "area",
          repo,
          area: given.area,
          projects: given.projects.length === 0 ? null : given.projects.join(" "),
          paths:
            given.paths.length === 0 ? null : given.paths.map((path) => folder(path)).join(" "),
          principal: given.principal ?? null,
          note: given.note ?? null,
          at,
        });
      });

/** An area now: its projects and folders, its principal, and the clankers concerned with it. */
export interface AreaView {
  readonly area: string;
  readonly projects: readonly string[];
  readonly paths: readonly string[];
  readonly principal: string | null;
  /** Clankers whose profile names this area among their areas of concern. */
  readonly concerned: readonly string[];
  readonly note: string | null;
}

/** Each area's latest drawing, by name, with the clankers whose profiles name it. */
export const viewAreas = (facts: {
  readonly area: readonly Stored<"area">[];
  readonly profile: readonly Stored<"profile">[];
}): readonly AreaView[] => {
  const latest = new Map<string, Stored<"area">>();
  for (const area of facts.area.toSorted(newestFirst)) {
    if (!latest.has(area.area)) {
      latest.set(area.area, area);
    }
  }
  const profiles = new Map<string, Stored<"profile">>();
  for (const profile of facts.profile.toSorted(newestFirst)) {
    if (!profiles.has(profile.agent)) {
      profiles.set(profile.agent, profile);
    }
  }
  return [...latest.values()]
    .map((area) => ({
      area: area.area,
      projects: area.projects === null ? [] : area.projects.split(" "),
      paths: area.paths === null ? [] : area.paths.split(" "),
      principal: area.principal,
      concerned: [...profiles.values()]
        .filter((profile) => (profile.areas ?? "").split(" ").includes(area.area))
        .map((profile) => profile.agent)
        .toSorted(),
      note: area.note,
    }))
    .toSorted((a, b) => a.area.localeCompare(b.area));
};

/** Each moon project's folder, repo-relative, ending in `/`. */
export type ProjectRoots = ReadonlyMap<string, string>;

/** Reads where each moon project lives, without changing anything. */
export const projectRootsOf = async (ctx: Context, from: string): Promise<ProjectRoots> => {
  const root = (await findRoot(ctx, from)) ?? from;
  const projects = await listProjects(ctx, root);
  return new Map(
    projects.map((project) => [project.id, folder(relative(root, project.root) || ".")] as const),
  );
};

/**
 * The area a repo path belongs to: the area with the longest folder that holds it (its own paths,
 * and its projects' folders); null when no area does.
 */
export const areaOfPath = (
  areas: readonly AreaView[],
  roots: ProjectRoots,
  path: string,
): string | null => {
  const matches = areas.flatMap((area) =>
    [...area.paths, ...area.projects.flatMap((id) => roots.get(id) ?? [])]
      .filter((prefix) => prefix === "./" || path.startsWith(prefix))
      .map((prefix) => ({ area: area.area, length: prefix === "./" ? 0 : prefix.length })),
  );
  return matches.toSorted((a, b) => b.length - a.length)[0]?.area ?? null;
};

/** A project's area: the area that names it, or else the one that holds its folder. */
export const areaOfProject = (
  areas: readonly AreaView[],
  roots: ProjectRoots,
  project: string,
): string | null =>
  areas.find((area) => area.projects.includes(project))?.area ??
  areaOfPath(areas, roots, roots.get(project) ?? `${project}/`);

/** `dalbo areas`: each area in this repo, its projects and folders, principal, and who's concerned. */
export const listAreas = async (
  ctx: Context,
  from: string,
  args: StoreArgs,
): Promise<CommandResult<readonly AreaView[]>> => {
  const facts = await withStore(ctx, from, args, async (store, repo) => ({
    area: ofRepo(await store.list("area"), repo),
    profile: ofRepo(await store.list("profile"), repo),
  }));
  return facts.success ? succeeded(viewAreas(facts.data)) : facts;
};

/** Refused unless `area` is drawn in this repo: what a slice affects is an area. */
export const areaDrawn = async (
  store: { readonly list: (type: "area") => Promise<readonly Stored<"area">[]> },
  repo: string,
  area: string,
): Promise<CommandResult<null>> =>
  ofRepo(await store.list("area"), repo).some((each) => each.area === area)
    ? succeeded(null)
    : failed(
        "AREA_NOT_FOUND",
        `no area ${area} in this repo: draw it first (dalbo area set ${area} …)`,
      );
