import type { Context } from '@/context/context'; 
import { getCollections } from './mongo';
import type { MongoCollections } from '@/datasources/mongo';

// interface TestLicenseAPI {
//   servers: MongoCollections['servers'];
//   sessions: MongoCollections['sessions'];
// }

// export interface TestContext {
//   dataSources: {
//     licenseAPI: TestLicenseAPI;
//   };
//   cache?: {
//     get: (...args: any) => Promise<any>;
//     set: (...args: any) => Promise<void>;
//     delete: (...args: any) => Promise<void>;
//   };
// }


// ////////////////////////////////////////////
//      Mock Context
// ////////////////////////////////////////////
export function createTestContext(): Context {
  return {
    dataSources: { licenseAPI: getCollections() },
    cache: {
      get: async () => undefined,
      set: async () => {},
      delete: async () => {},
    },
  };
}