import { ObjectId } from "mongodb";
import { adaptMongoToGraphQL } from "@/utils/adaptMongoToGraphQL";
import type { LicenseServerInfoResolvers} from "@/__generated__/types";
import type { Context } from "@/context/context";

import { adaptSessionModelToGraphQLWithServer } from "@/utils/adaptSessionModelToGraphQLWithServer";

// Nested relationship to return the array of orders for a given user
export const licenseServerInfoResolvers: LicenseServerInfoResolvers<Context> = {
  
  async sessions(server, __, { dataSources }) {
    const { sessions } = dataSources.licenseAPI;

    const serverObjectId = new ObjectId(server.id);

    const docs = await sessions.find({ serverId: serverObjectId }).toArray();

    return docs.map(doc => adaptSessionModelToGraphQLWithServer(doc, server));  
  },
};