import { SyntaxKind } from "ts-morph";
import type { NamedPlace } from "./places.ts";

/** Whether a place is a key of a schema: what's written by it, and read, has the name (slice-064b, Design 3). Known by its value, which is a schema of zod's, whatever made it. */
export const isSchemasKey = ({ node }: Pick<NamedPlace, "node">): boolean =>
  (node.getParentIfKind(SyntaxKind.PropertyAssignment) ??
    node.getParentIfKind(SyntaxKind.ShorthandPropertyAssignment)) !== undefined &&
  node.getType().getProperty("_zod") !== undefined;
