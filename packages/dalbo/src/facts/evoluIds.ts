import { createIdFromString } from "@evolu/common";

/**
 * Evolu's id of a text: the first 16 bytes of its SHA-256, base64url. Behind the Evolu fence
 * (slice-003a2a, Design 8) until the id is dalbo's own, worked out with Web Crypto (Design 4).
 */
export const evoluIdOf = (text: string): string => createIdFromString(text);
