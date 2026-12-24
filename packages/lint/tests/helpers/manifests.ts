import type { ManifestAt } from "#src/codeSmells/rules/manifests.ts";

/** A package.json in each folder of `held`, by its path, read as a rule reads one; null where it isn't JSON. */
export const manifestsOf =
  (held: object): ManifestAt =>
  (folder) => {
    const json = new Map<unknown, unknown>(Object.entries(held)).get(folder);
    return json === undefined ? null : { folder, json };
  };
