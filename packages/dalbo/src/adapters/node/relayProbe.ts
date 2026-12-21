import type { RelayAddress } from "../../facts/relayAddress.ts";

/**
 * Whether a relay answers at `address`: a WebSocket opened there within `waitMs` (slice-012f, the contract's answer
 * 57: what syncs is a relay running, so the migration's guard asks one, never the store's config). Refused, closed or
 * silent past the wait, none answers. A web API, as a browser has it.
 */
export const relayAnswers = (address: RelayAddress, waitMs = 1000): Promise<boolean> =>
  new Promise((resolve) => {
    const socket = new WebSocket(address);
    // Settled before the socket's closed: closing a socket still connecting fires its error at once, inside `close`.
    const answered = (answers: boolean) => {
      clearTimeout(timer);
      resolve(answers);
      socket.close();
    };
    const timer = setTimeout(() => {
      answered(false);
    }, waitMs);
    socket.addEventListener("open", () => {
      answered(true);
    });
    socket.addEventListener("error", () => {
      answered(false);
    });
  });
