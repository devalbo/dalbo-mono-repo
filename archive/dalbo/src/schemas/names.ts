import { z } from "zod";

/** The checks dalbo knows. A closed set: adding one is a deliberate, reviewable change. */
export const checkNameSchema = z.enum(["typecheck", "lint", "format", "css", "coverage", "e2e"]);
export type CheckName = z.infer<typeof checkNameSchema>;

/** A workspace package's `name` from its package.json. */
export const packageNameSchema = z.string().min(1).brand<"PackageName">();
export type PackageName = z.infer<typeof packageNameSchema>;

/** A moon project id (`dalbo`, `site`, `root`): moon's name for a package, not npm's. */
export const projectIdSchema = z.string().min(1).brand<"ProjectId">();
export type ProjectId = z.infer<typeof projectIdSchema>;
