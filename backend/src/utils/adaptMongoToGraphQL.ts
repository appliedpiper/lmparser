import { ObjectId } from 'mongodb';
import type { WithId } from 'mongodb';
import type { MongoDocument } from '@/datasources/models/mongoLicenseModels';

export type WithGraphQLId<T> = Omit<T, '_id'> & {id: string};

/**
 * Converts MongoDB document to GraphQL-safe objects
 */
export function adaptMongoToGraphQL<T extends MongoDocument>(
  doc: WithId<T>
): WithGraphQLId<T> {
  
  if (!doc._id) {
    throw new Error('Document is missing _id');
  }

  // Replace _id with id, spread the rest of the parent object
  const { _id, ...rest } = doc as T & { _id: ObjectId };

  return {
    ...rest,
    id: _id.toString(),
  };
}
