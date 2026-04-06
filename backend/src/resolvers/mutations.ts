import { ObjectId } from "mongodb";
import type { OptionalId } from "mongodb";
import type { LicenseSession, MutationResolvers } from "@/__generated__/types";
import type { LicenseSessionModel } from "@/datasources/models/mongoLicenseModels";
import { adaptSessionInputToMongo } from "@/utils/adaptSessionInputToMongo";
import { adaptSessionModelToGraphQLBase } from "@/utils/adaptSessionModelToGraphQLBase";
import { adaptServerInputToMongo } from "@/utils/adaptServerInputToMongo";
import { adaptServerModelToGraphQL } from "@/utils/adaptServerModelToGraphQL";

export const mutationResolvers: MutationResolvers = {
  // Add a new license server
  async addServer (_, { serverInfo }, { dataSources }) {
    const { servers } = dataSources.licenseAPI;
    
    // 1️⃣ Build Mongo Docs
    const doc = adaptServerInputToMongo(serverInfo);

    // 2️⃣ Insert
    const result = await servers.insertOne(doc);

    // 3️⃣ Return GraphQL-safe objects
    return adaptServerModelToGraphQL({
      ...doc,
      _id: result.insertedId,
    });
    
  },

  async addSession (_, { session }, { dataSources }) {
    const { sessions } = dataSources.licenseAPI;
    
    // 1️⃣ Build Mongo Docs
    const doc = adaptSessionInputToMongo(session);

    // 2️⃣ Insert
    const result = await sessions.insertOne(doc);

    // 3️⃣ Return GraphQL-safe objects
    return {
      ...adaptSessionModelToGraphQLBase({
        ...doc,
        _id: result.insertedId,
      }),
      server: {} as any, // resolved with nested resolver
    }

  },

  async addSessions (_, { sessions: sessionList }, { dataSources }) {
    const { sessions: sessionsCollection } = dataSources.licenseAPI;
    
    // 1️⃣ Build Mongo Docs
    const docs = sessionList.map(adaptSessionInputToMongo);
    
    // 2️⃣ Insert
    const result = await sessionsCollection.insertMany(docs);
         
    // 3️⃣ Return GraphQL-safe objects
    return docs.map((doc, index) => ({
      ...adaptSessionModelToGraphQLBase({
        ...doc,
        _id: result.insertedIds[index],
      }),
      server: {} as any, // resolved with nested resolver
    }));
  },
};