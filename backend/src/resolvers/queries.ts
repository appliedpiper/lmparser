import type { LicenseServerInfo, LicenseSession, QueryResolvers } from "@/__generated__/types";
import type { LicenseServerInfoModel, LicenseSessionModel } from "@/datasources/models/mongoLicenseModels";
import type { Context } from '@/context/context';
import { findDocumentById, findDocuments } from "./helpers/queryHelpers";

// ////////////////////////////////////////////////////////
//  Write GraphQL Queries against your DataSources here
// ////////////////////////////////////////////////////////
export const queryResolvers: QueryResolvers<Context> = {
  // Get All Available Users
  async servers (_, __, { dataSources }) {
    // const { servers } = dataSources.liscenseAPI;
    // const docs = await servers.find({}).toArray();
    // if (!docs) return [];
    // return docs.map(withMongoId);
    return findDocuments<LicenseServerInfoModel, LicenseServerInfo>(dataSources.licenseAPI.servers);
  },

  // Get a single user by name
  async server (_, { id }, { dataSources }) {
    return findDocumentById<LicenseServerInfoModel, LicenseServerInfo>(dataSources.licenseAPI.servers, id); 
  },

  // Get All Orders
  async sessions (_, __, { dataSources}) {
    return findDocuments<LicenseSessionModel, LicenseSession>(dataSources.licenseAPI.sessions);
  },

  // Get Order By ID
  async session (_, {id}, {dataSources}){
    return findDocumentById<LicenseSessionModel, LicenseSession>(dataSources.licenseAPI.sessions, id);
  }
};