import { memoryStorage } from "../../../helpers/shared-store/memoryStorage.ts";
import { factStoreContract } from "../../../helpers/shared-store/factStoreContract.ts";

factStoreContract(() => Promise.resolve(memoryStorage()), "memory");
