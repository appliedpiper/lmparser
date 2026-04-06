import { ObjectId } from "mongodb";
import type { OptionalId } from "mongodb";

import type { LicenseServerInfoModel } from "@/datasources/models/mongoLicenseModels";
import type { LicenseServerInfoInput } from "@/__generated__/types";


export function adaptServerInputToMongo(
  input: LicenseServerInfoInput
): OptionalId<LicenseServerInfoModel> {
  return {
    startTime: input.startTime,
    serverVersion: input.serverVersion,
    serverHost: input.serverHost,
    licensePort: input.licensePort,
    vendorDaemonPort: input.vendorDaemonPort ?? undefined,
    serverTimeZone: input.serverTimeZone,
    features: input.features,
  };
}
