import { ObjectId, Collection, Filter } from 'mongodb';
import { adaptMongoToGraphQL } from '@/utils/adaptMongoToGraphQL';
import { MongoDocument } from '@/datasources/models/mongoLicenseModels';

/**
 * Find multiple documents with an optional filter.
 */
export async function findDocuments<TModel extends MongoDocument, TGraphQL>(
  collection: Collection<TModel>,
  filter: Filter<TModel> = {}
): Promise<TGraphQL[]> {
  const docs = await collection.find(filter).toArray();
  
  // Adapter boundary: Mongo → GraphQL
  return (docs || []).map(doc => adaptMongoToGraphQL(doc) as TGraphQL);
}

/**
 * Find a single document by ID or arbitrary filter.
 */
export async function findDocumentById<TModel extends MongoDocument, TGraphQL>(
  collection: Collection<TModel>,
  id?: string
): Promise<TGraphQL | null> {
  if (!id) return null;

  const doc = await collection.findOne({ _id: new ObjectId(id) } as Filter<TModel>);
  
  // Adapter boundary: Mongo → GraphQL
  return doc ? adaptMongoToGraphQL(doc) as TGraphQL : null;
}

/**
 * Optional: find a single document by filter (non-ID)
 */
export async function findDocument<TModel extends MongoDocument, TGraphQL>(
  collection: Collection<TModel>,
  filter: Filter<TModel>
): Promise<TGraphQL | null> {
  const doc = await collection.findOne(filter);
  
  // Adapter boundary: Mongo → GraphQL
  return doc ? adaptMongoToGraphQL(doc) as TGraphQL: null;
}