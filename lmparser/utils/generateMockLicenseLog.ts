import * as fs from 'fs';
import { DateTime } from 'luxon';
import { LicenseLogServerInfo } from '../src/lmparser';

// Log Generator Interface
export interface LogGeneraterOptions {
  outputFilePath: string;           // Where to save the Log (default: ./licenselogs/test.log)
  numSessions: number;              // OUT followed by IN
  numOpenSessions?: number;         // OUT without IN
  numRejected?: number;             // DENIED OR UNSUPPORTED
  numUnmatchedIns?: number;         // IN without OUT
  headerInfo?: LicenseLogServerInfo;   // License Log Header Information
}

// -------------------------------------------------------------------------
//                Parameters to randomize for license sessions
// -------------------------------------------------------------------------
const licenseUsers = ['alice', 'bob', 'carol', 'dave', 'eve'];
const licenseFeatures = ['AGENTS','API', 'CAD', 'SAP', 'SIM', 'VIZ'];      // Generic Features
const userHosts = ['host1', 'host2', 'host3', 'host4', 'host5'];
const rejectedEvents = ['DENIED', 'UNSUPPORTED'];

// -------------------------------------------------------------------------
//                           Helper Functions
// -------------------------------------------------------------------------

// Function to randomly select a parameter
function randomSelector<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

// Function to add a random amount of time for the next license event
function nextTimestamp(inputTime: DateTime, offset: number = 0): DateTime {
  // Advance the time by 1-60 seconds
  // Offset is number of minutes to advance the current time
  return inputTime.plus({ seconds: Math.floor(Math.random() * 60) + 1 + (offset * 60) });
}

// -------------------------------------------------------------------------
//                        License Header Generator
// -------------------------------------------------------------------------
function generateHeader(info: LicenseLogServerInfo): string[]{
  const {
    startTime,        // e.g. "Fri Jul 18 2025 10:02:27 EDT"
    serverVersion,    // e.g. "${serverVersion}"
    serverHost,       // e.g. "abcd1234ef56"
    licensePort,      // e.g. ${licensePort}
    vendorDaemonPort, // e.g. ${vendorDaemonPort}
    serverTimeZone,   // e.g. "EDT"
  } = info;

  const dt = DateTime.fromFormat(startTime, 'yyyy-MM-dd HH:mm:ss');
  const timeStamp = dt.toFormat('HH:mm:ss');

  return [
    `${timeStamp} (lmgrd) -----------------------------------------------`,
    `${timeStamp} (lmgrd)   Please Note:`,
    `${timeStamp} (lmgrd)`,
    `${timeStamp} (lmgrd)   This log is intended for debug purposes only.`,
    `${timeStamp} (lmgrd)   In order to capture accurate license`,
    `${timeStamp} (lmgrd)   usage data into an organized repository,`,
    `${timeStamp} (lmgrd)   please enable report logging. Use Flexera's`,
    `${timeStamp} (lmgrd)   software license administration  solution,`,
    `${timeStamp} (lmgrd)   FlexNet Manager, to  readily gain visibility`,
    `${timeStamp} (lmgrd)   into license usage data and to create`,
    `${timeStamp} (lmgrd)   insightful reports on critical information like`,
    `${timeStamp} (lmgrd)   license availability and usage. FlexNet Manager`,
    `${timeStamp} (lmgrd)   can be fully automated to run these reports on`,
    `${timeStamp} (lmgrd)   schedule and can be used to track license`,
    `${timeStamp} (lmgrd)   servers and usage across a heterogeneous`,
    `${timeStamp} (lmgrd)   network of servers including Windows NT, Linux`,
    `${timeStamp} (lmgrd)   and UNIX.`,
    `${timeStamp} (lmgrd)`,
    `${timeStamp} (lmgrd) -----------------------------------------------`,
    `${timeStamp} (lmgrd)`,
    `${timeStamp} (lmgrd) Server's System Date and Time: ${dt.toFormat("EEE LLL dd yyyy HH:mm:ss")} ${serverTimeZone}`,
    `${timeStamp} (lmgrd) Changing message security level from -1 to 0`,
    `${timeStamp} (lmgrd) SLOG: Summary LOG statistics is enabled.`,
    `${timeStamp} (lmgrd) FlexNet Licensing (${serverVersion}) started on ${serverHost} (linux) (${dt.toFormat("M/d/yyyy")})`,
    `${timeStamp} (lmgrd) Copyright (c) 1988-2024 Flexera. All Rights Reserved.`,
    `${timeStamp} (lmgrd) World Wide Web:  http://www.flexerasoftware.com`,
    `${timeStamp} (lmgrd) License file(s): /opt/galaxy/galaxylm/galaxylm.lic`,
    `${timeStamp} (lmgrd) lmgrd tcp-port ${licensePort}`,
    `${timeStamp} (lmgrd) (@lmgrd-SLOG@) ===============================================`,
    `${timeStamp} (lmgrd) (@lmgrd-SLOG@) === LMGRD ===`,
    `${timeStamp} (lmgrd) (@lmgrd-SLOG@) Start-Date: ${dt.toFormat("EEE LLL dd yyyy HH:mm:ss")} ${serverTimeZone}`,
    `${timeStamp} (lmgrd) (@lmgrd-SLOG@) PID: 1`,
    `${timeStamp} (lmgrd) (@lmgrd-SLOG@) LMGRD Version: ${serverVersion} ( build 293152 (ipv6))`,
    `${timeStamp} (lmgrd) (@lmgrd-SLOG@)`,
    `${timeStamp} (lmgrd) (@lmgrd-SLOG@) === Network Info ===`,
    `${timeStamp} (lmgrd) (@lmgrd-SLOG@) Listening port: ${licensePort}`,
    `${timeStamp} (lmgrd) (@lmgrd-SLOG@)`,
    `${timeStamp} (lmgrd) (@lmgrd-SLOG@) === Startup Info ===`,
    `${timeStamp} (lmgrd) (@lmgrd-SLOG@) Server Configuration: Single Server`,
    `${timeStamp} (lmgrd) (@lmgrd-SLOG@) Command-line options used at LS startup: -z -c /opt/galaxy/galaxylm/galaxylm.lic -l /opt/galaxy/lmlogs/lmgrd_debug.log`,
    `${timeStamp} (lmgrd) (@lmgrd-SLOG@) License file(s) used:  /opt/galaxy/galaxylm/galaxylm.lic`,
    `${timeStamp} (lmgrd) (@lmgrd-SLOG@) ===============================================`,
    `${timeStamp} (lmgrd) Starting vendor daemons ...`,
    `${timeStamp} (lmgrd) Starting vendor daemon at port ${vendorDaemonPort}`,
    `${timeStamp} (lmgrd) Using vendor daemon port ${vendorDaemonPort} specified in license file`,
    `${timeStamp} (lmgrd) Started galaxylm (internet tcp_port ${vendorDaemonPort} pid 8)`,
  ];
}

// -------------------------------------------------------------------------
//                            License Generator
// -------------------------------------------------------------------------
export function generateLicenseLog(options: LogGeneraterOptions): string {
  // Destructure options and specify defaults for optional parameters
  const { 
    outputFilePath,
    numSessions,
    numOpenSessions = 0,
    numRejected = 0,
    numUnmatchedIns = 0,
    headerInfo,
  } = options;

  // Empty Array to store license entries
  const logLines: string[] = [];

  // Create current Timestamp
  let currentTime: DateTime;

  // Store the Header Separately for later sorting
  let headerLines:string[] = []; 

  // --- 1. Add Header to Log ---
  if(headerInfo) {
    currentTime = DateTime.fromFormat(headerInfo.startTime,'yyyy-MM-dd HH:mm:ss');
    headerLines = generateHeader(headerInfo);
    fs.writeFileSync(outputFilePath, headerLines.join('\n') + '\n', 'utf8');

    // Use headerInfo features if they exist
    if(headerInfo.features && headerInfo.features.length > 0) {
      // Override the default licenseFeatures with those from headerInfo
      licenseFeatures.length = 0; // Clear existing features
      headerInfo.features.forEach(feature => licenseFeatures.push(feature));
    }
  } else {
    currentTime = DateTime.local();
  }

  // --- 2. Valid Sessions (OUT then IN) ---
  for(let i = 0; i < numSessions; i++) {
    // Create a random session based on 
    const user = randomSelector(licenseUsers);
    const feature = randomSelector(licenseFeatures);
    const host = randomSelector(userHosts);

    // OUT timestamp
    currentTime = nextTimestamp(currentTime);
    logLines.push(`${currentTime.toFormat('HH:mm:ss')} (server) OUT: "${feature}" ${user}@${host}`);

    // IN timestamp
    // Create random offset between 1 and 120 minutes
    const inOffset = Math.floor(Math.random() * 120) + 1;
    const tsIn = nextTimestamp(currentTime, inOffset);
    logLines.push(`${tsIn.toFormat('HH:mm:ss')} (server) IN: "${feature}" ${user}@${host}`);
  }

  // --- 3. Open Sessions (OUT only) ---
  for (let i = 0; i < numOpenSessions; i++) {
    // Create a random session based on 
    const user = randomSelector(licenseUsers);
    const feature = randomSelector(licenseFeatures);
    const host = randomSelector(userHosts);

    // Advance the Current Time
    currentTime = nextTimestamp(currentTime);
    
    // OUT timestamp
    const outOffset = Math.floor(Math.random() * 30) + 1;
    const tsOut = nextTimestamp(currentTime, outOffset);
    logLines.push(`${tsOut.toFormat('HH:mm:ss')} (server) OUT: "${feature}" ${user}@${host}`);
  }

  // --- 4. Rejected Events ---
  for (let i = 0; i < numRejected; i++) {
    // Create a random session based on 
    const user = randomSelector(licenseUsers);
    const feature = randomSelector(licenseFeatures);
    const host = randomSelector(userHosts);
  
    // Advance the Current Time
    currentTime = nextTimestamp(currentTime);

    // Rejected TimeStamp
    const rOffset = Math.floor(Math.random() * 15) + 1;
    const ts = nextTimestamp(currentTime, rOffset);

    // Rejected Event Type
    const eventType = randomSelector(rejectedEvents);

    // Construct the Error Message based on Error Type
    const msg = 
      eventType === 'DENIED'
        ? `(License client not authorized. (-188,351))`
        : `(License server system does not support this feature. (-18,327))`;

    logLines.push(`${ts.toFormat('HH:mm:ss')} (server) ${eventType}: "${feature}" ${user}@${host}  ${msg}`);
  }

  // --- 4. Unmatched INs ---
  for (let i = 0; i < numUnmatchedIns; i++) {
    // Create a random session based on 
    const user = randomSelector(licenseUsers);
    const feature = randomSelector(licenseFeatures);
    const host = randomSelector(userHosts);

    // In timestamp
    const tsIn = nextTimestamp(currentTime);
    logLines.push(`${tsIn.toFormat('HH:mm:ss')} (server) IN: "${feature}" ${user}@${host}`);
  }

  // Ensure chronological order
  logLines.sort((a, b) =>{
    const timeA = DateTime.fromFormat(a.substring(0, 8), 'HH:mm:ss');
    const timeB = DateTime.fromFormat(b.substring(0, 8), 'HH:mm:ss');
    return timeA.toMillis() - timeB.toMillis();
  });

  // Wrtie the Log to File
  if(headerInfo) {
    fs.appendFileSync(outputFilePath, logLines.join('\n'), 'utf8');
  } else {
    fs.writeFileSync(outputFilePath, logLines.join('\n'), 'utf8');
  }
  return outputFilePath;
}