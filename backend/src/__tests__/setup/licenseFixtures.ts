import { parseLicenseLog, buildUserSessions } from "lmparser/src/lmparser";
import type { LicenseLogSession } from "lmparser/src/lmparser";
import type { LicenseServerInfoInput } from "@/__generated__/types";

import { generateLicenseLog } from 'lmparser/utils/generateMockLicenseLog';
import type { LogGeneraterOptions } from "lmparser/utils/generateMockLicenseLog";

export interface LicenseTestFixtures {
  serverInfo: LicenseServerInfoInput;
  sessions: LicenseLogSession[];
}

export async function createLicenseFixtures(
  options: Partial<LogGeneraterOptions> = {}
): Promise<LicenseTestFixtures> {
  // Normalize headerInfo Fields
  const headerInfo = {
    // default Values
    startTime: options?.headerInfo?.startTime ?? '2025-06-01 00:00:00',
    serverVersion: options?.headerInfo?.serverVersion ?? 'v11.19.6.0 build 293152 x64_linux',
    serverHost: options?.headerInfo?.serverHost ?? 'abcd1234ef56',
    licensePort: options?.headerInfo?.licensePort ?? 27000,
    vendorDaemonPort: options?.headerInfo?.vendorDaemonPort ?? 12345,
    serverTimeZone: options?.headerInfo?.serverTimeZone ?? 'PST',
    features: options?.headerInfo?.features ?? ['CAD', 'SIM', 'RENDER'],
  };
  
  // Resolve options with defaults if not provided
  const resolvedOptions: LogGeneraterOptions = {
    outputFilePath: options?.outputFilePath ?? `${__dirname.replace(/\\/g, '/')}/logs/test.log`,
    numSessions: options?.numSessions ?? 100,
    numOpenSessions: options?.numOpenSessions ?? 5,
    numRejected: options?.numRejected ?? 10,
    numUnmatchedIns: options?.numUnmatchedIns ?? 1,
    headerInfo, 
  };

  // Generate a License Log File
  const logPath = generateLicenseLog(resolvedOptions);

  const parsedInfo = await parseLicenseLog(logPath);

  if (!parsedInfo.serverInfo) {
    throw new Error(`License Log: ${logPath} - Missing Server Info`);
  }

  // Extract the Server Info
  const serverInfo = parsedInfo.serverInfo;

  // Create the Sessions
  const sessions = buildUserSessions(parsedInfo.logEntries);

  return {
    serverInfo,
    sessions
  };
}