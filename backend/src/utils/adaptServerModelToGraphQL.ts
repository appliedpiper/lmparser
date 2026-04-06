import type { LicenseServerInfoModel } from "@/datasources/models/mongoLicenseModels";
import type { LicenseServerInfo } from "@/__generated__/types";


export function adaptServerModelToGraphQL(
  doc: LicenseServerInfoModel
): LicenseServerInfo {
  return {
    id: doc._id.toString(),
    startTime: doc.startTime,
    serverVersion: doc.serverVersion,
    serverHost: doc.serverHost,
    licensePort: doc.licensePort,
    vendorDaemonPort: doc.vendorDaemonPort,
    serverTimeZone: doc.serverTimeZone,
    features: doc.features,
    sessions: [], // nested resolver
  };
}
