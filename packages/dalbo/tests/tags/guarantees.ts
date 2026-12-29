import { STORE_GUARANTEES } from "dalbo-store-interface/shared-test";
import { VERSION_GUARANTEES } from "dalbo-version-control/shared-test";

/** Each owner's guarantees, which its own scenarios try: the stores' (slice-062d), and version control's (slice-066). */
export const GUARANTEES = [STORE_GUARANTEES, VERSION_GUARANTEES];
