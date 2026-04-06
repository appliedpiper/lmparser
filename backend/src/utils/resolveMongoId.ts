import { ObjectId } from 'mongodb';

type MongoIdParent = {
  id?: string | ObjectId;
  _id?: ObjectId;
};


/**
 *  * Normalize MongoDB IDs for GraphQL `ID` fields.
 *
 * Supports:
 *  - parent._id: ObjectId        (Mongo documents)
 *  - parent.id: ObjectId         (mutation returns)
 *  - parent.id: string           (already normalized)
 * @param parent            // GraphQL parent object
 * @param parentName        // GraphQL Source name for error message
 * @returns                 // GraphQL `ID` field as a string
 */
export function resolveMongoId(
  parent: MongoIdParent,
  parentName = 'Missing Parent Name'
): string {
  // Case 1: Mongo document
  if (parent._id instanceof ObjectId) {
    return parent._id.toString();
  }

  // Case 2: GraphQL object with id as ObjectId
  if (parent.id instanceof ObjectId) {
    return parent.id.toString();
  }

  // Case 3: GraphQL object already normalized with id as string
  if (typeof parent.id === 'string') {
    return parent.id;
  }

  throw new Error(`${parentName} is missing id/_id`);
}