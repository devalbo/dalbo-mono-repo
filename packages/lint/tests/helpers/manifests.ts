import type { Manifest, ManifestAt } from "#src/codeSmells/rules/manifests.ts";

type Held = Readonly<Record<Manifest["folder"], Manifest["json"]>>;

/** A package.json in each folder of `held`, by its path, read as a rule reads one; null where it isn't JSON. */
export const manifestsOf =
  (held: Held): ManifestAt =>
  (folder) => {
    const json = new Map(Object.entries(held)).get(folder);
    return json === undefined ? null : { folder, json };
  };
