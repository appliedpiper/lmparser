import env from '../lib/env';
import { MongoClient, Collection, Db } from "mongodb";
// import type { LicenseServerInfo, LicenseSession } from "@/__generated__/types";

import type { LicenseServerInfoModel, LicenseSessionModel } from '@/datasources/models/mongoLicenseModels';

// /////////////////////////////////////////////////
//            MongoDB Connection Info             //
// /////////////////////////////////////////////////

const MONGO_URI = env.MONGO_URI ?? 'mongodb://localhost:27017';
const DB_NAME = env.DB_NAME ?? 'license_monitoring';

let mongoClient: MongoClient | null = null;

// /////////////////////////////////////////////////
//  Defining Data Sources - Adding to Context     //
// /////////////////////////////////////////////////
export type MongoCollections = {
  servers: Collection<LicenseServerInfoModel>;
  sessions: Collection<LicenseSessionModel>;
};

// /////////////////////////////////////////////////
//              Establish Connections             //
// /////////////////////////////////////////////////
export async function initMongo(): Promise<MongoCollections> {
  if (!mongoClient) {
    mongoClient = new MongoClient(MONGO_URI);
    await mongoClient.connect();
    console.log(`✅ Connected to MongoDB: ${DB_NAME}`)
  }

  const db: Db = mongoClient.db(DB_NAME);

  return {
    servers: db.collection<LicenseServerInfoModel>('servers'),
    sessions: db.collection<LicenseSessionModel>('sessions'),
  };
}

// /////////////////////////////////////////////////
//              Close Connection                  //
// /////////////////////////////////////////////////
export async function closeDatabaseConnection() {
  if (mongoClient) {
    await mongoClient.close();
    mongoClient = null;
    console.log("🧹 MongoDB connection closed.");
  }
}