import { Resolvers } from "@/__generated__/types";
import { queryResolvers } from "@/resolvers/queries";
import { mutationResolvers } from "@/resolvers/mutations";
import { licenseServerInfoResolvers } from "./licenseServerInfo";
import { licenseSessionResolvers } from "./licenseSession";
import { DateScalar } from "@/scalars/DateScalar";
import { Email } from "@/scalars/EmailScalar";

// Combined Export for all Resolvers
export const resolvers: Resolvers = {
  Email,
  Date: DateScalar,
  Query: queryResolvers,
  Mutation: mutationResolvers,
  LicenseServerInfo: licenseServerInfoResolvers,
  LicenseSession: licenseSessionResolvers,
}