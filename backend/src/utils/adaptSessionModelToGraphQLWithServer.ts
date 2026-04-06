import type { LicenseSessionModel } from "@/datasources/models/mongoLicenseModels";
import type { LicenseServerInfo, LicenseSession } from "@/__generated__/types";
import { adaptSessionModelToGraphQLBase } from "./adaptSessionModelToGraphQLBase";


export function adaptSessionModelToGraphQLWithServer(
  doc: LicenseSessionModel,
  server: LicenseServerInfo
): LicenseSession {
  return {
    ...adaptSessionModelToGraphQLBase(doc),
    server,
  };
}
