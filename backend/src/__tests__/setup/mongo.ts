import type { MongoCollections } from "@/datasources/mongo";
import { MongoClient, Db } from "mongodb";
import { MongoMemoryServer } from "mongodb-memory-server";

// import type { LicenseServerInfo, LicenseSession } from '@/__generated__/types';
import type { LicenseServerInfoModel, LicenseSessionModel } from "@/datasources/models/mongoLicenseModels";

let mongoServer: MongoMemoryServer;
let client: MongoClient;
let db: Db;
let collections: MongoCollections;

export async function connectMongo() {
  // Check if MongoDB in-memory server is already running
  if (mongoServer) return { client, db };

  // Start a new in-memory MongoDB server
  mongoServer = await MongoMemoryServer.create();
  client = new MongoClient(mongoServer.getUri());
  await client.connect();
  db = client.db('testdb');

  // Define collections for license servers and sessions
  collections = {
    servers: db.collection<LicenseServerInfoModel>('servers'),
    sessions: db.collection<LicenseSessionModel>('sessions'),
  };

  return { collections, client, db };
}

// Disconnect from MongoDB and stop the in-memory server
export async function disconnectMongo() {
  if (client) await client.close();
  if (mongoServer) await mongoServer.stop();
}

// Clear all documents from all collections
export async function clearMongo() {
  if (!db) return;
  
  const inMemCollections = await db.collections();
  for (const collection of inMemCollections) {
    await collection.deleteMany({});
  }
}

// Get the MongoDB collections
export function getCollections(): MongoCollections {
  if (!collections) {
    throw new Error("MongoDB collections have not been initialized. Call connectMongo first.");
  }
  return collections;
}