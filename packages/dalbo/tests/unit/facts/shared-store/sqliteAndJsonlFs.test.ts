import { freshStorage } from "../../../helpers/shared-store/real/freshStorage.ts";
import { factStoreContract } from "../../../helpers/shared-store/factStoreContract.ts";

factStoreContract(freshStorage, "sqlite and jsonl-fs");
