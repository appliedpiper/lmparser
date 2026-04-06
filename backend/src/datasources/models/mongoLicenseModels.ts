import { ObjectId } from 'mongodb';

export type MongoDocument = {
  _id?: ObjectId;
};

export interface LicenseServerInfoModel {
  _id: ObjectId;
  startTime: string;
  serverVersion: string;
  serverHost: string;
  licensePort: number;
  vendorDaemonPort?: number;
  serverTimeZone: string;
  features: string[];
}

export interface LicenseSessionModel {
  /** Mongo primary key */
  _id: ObjectId;
  /** Foreign key → LicenseServerInfo._id */
  serverId: ObjectId;
  /** User associated with the session */
  user: string;
  /** Feature accessed during the session */
  feature: string;
  /** Hostname where the session originated */
  host: string;
  /** Vendor daemon / background process */
  vendor?: string;
  /** ISO timestamp when license was checked out */
  checkoutTime?: string;
  /** ISO timestamp when license was checked back in */
  checkinTime?: string;
  /** Duration in seconds */
  durationSeconds?: number;
  /** Session does not have a corresponding IN event */
  openSession: boolean;
  /** DENIED or UNSUPPORTED event */
  rejectedEvent?: boolean;
  /** IN event without OUT event */
  unmatchedEvent?: boolean;
  /** Error message if present */
  message?: string;
}
