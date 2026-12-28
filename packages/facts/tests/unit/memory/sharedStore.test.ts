import { memoryStorage } from "../../../shared-test/shared-store/memoryStorage.ts";
import { factStoreContract } from "../../../shared-test/shared-store/contract/factStoreContract.ts";

factStoreContract(() => Promise.resolve(memoryStorage()), "memory");
