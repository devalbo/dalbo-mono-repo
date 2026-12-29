import type { Itself, Landed } from "#src/adapters/ports.ts";
import type { FilePath } from "dalbo-facts";

const LANDED: Landed = { is: "landed" };

/**
 * `Itself.landed` answering as a test says (slice-003a2c, Design 4): landed unless told, or "fails",
 * git failing as it would with no git to run. Each folder asked is put in `asked`, when given.
 */
export const landedOver =
  (landed: Landed | "fails" = LANDED, asked: FilePath[] = []): Itself["landed"] =>
  (folder) => {
    asked.push(folder);
    return landed === "fails"
      ? Promise.reject(new Error("spawn git ENOENT"))
      : Promise.resolve(landed);
  };
