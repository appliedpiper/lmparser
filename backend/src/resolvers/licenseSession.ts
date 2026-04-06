import type { LicenseServerInfo, LicenseSessionResolvers } from "@/__generated__/types";
import { LicenseServerInfoModel } from "@/datasources/models/mongoLicenseModels";
import { adaptMongoToGraphQL } from "@/utils/adaptMongoToGraphQL";
import { ObjectId } from "mongodb";

// Nested relationship to return the array of orders for a given user
export const licenseSessionResolvers: LicenseSessionResolvers = {
  async server(session, __, { dataSources }) {
    const { servers } = dataSources.licenseAPI;

    const doc = await servers.findOne({ 
      _id: new ObjectId(session.serverId),
    });
    
    if (!doc) {
      throw new Error(
        `LicenseSession ${session.id} references missing server ${session.serverId}`
      );
    }

    return adaptMongoToGraphQL<LicenseServerInfoModel>(doc) as LicenseServerInfo;
  },
};