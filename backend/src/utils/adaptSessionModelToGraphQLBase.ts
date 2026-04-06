import type { LicenseSessionModel } from "@/datasources/models/mongoLicenseModels";
import type { LicenseSession } from "@/__generated__/types";

export function adaptSessionModelToGraphQLBase(
  doc: LicenseSessionModel
): Omit<LicenseSession, 'server'> {
  return {
    id: doc._id.toString(),             // 🔑 fix
    serverId: doc.serverId.toString(),  // 🔑 fix
    user: doc.user,
    feature: doc.feature,
    host: doc.host,
    vendor: doc.vendor,
    checkoutTime: doc.checkoutTime,
    checkinTime: doc.checkinTime,
    durationSeconds: doc.durationSeconds,
    openSession: doc.openSession,
    rejectedEvent: doc.rejectedEvent,
    unmatchedEvent: doc.unmatchedEvent,
    message: doc.message,
  };
}
