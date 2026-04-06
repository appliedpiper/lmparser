import { ObjectId } from "mongodb";
import type { OptionalId } from "mongodb";

import type { LicenseSessionModel } from "@/datasources/models/mongoLicenseModels";
import type { LicenseSessionInput } from "@/__generated__/types";


export function adaptSessionInputToMongo(
  input: LicenseSessionInput
): OptionalId<LicenseSessionModel> {
  return {
    user: input.user,
    feature: input.feature,
    host: input.host,
    serverId: new ObjectId(input.serverId),

    vendor: input.vendor ?? undefined,
    checkoutTime: input.checkoutTime ?? undefined,
    checkinTime: input.checkinTime ?? undefined,
    durationSeconds: input.durationSeconds ?? undefined,
    rejectedEvent: input.rejectedEvent ?? undefined,
    unmatchedEvent: input.unmatchedEvent ?? undefined,
    message: input.message ?? undefined,

    openSession: input.openSession ?? false,
  };
}
