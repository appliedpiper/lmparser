import * as fs from 'fs';
import * as readline from 'readline';
import { DateTime } from 'luxon';

// Vendor Daemon Name
// This can be used to grab specific information from the vendor daemon header
// const vendorDaemonName: string = 'galaxylm';

// ///////////////////////////////////////////////////////
//              License Server Information              //
// ///////////////////////////////////////////////////////
interface LicenseLogServerInfo {
  startTime: string;
  serverVersion: string;
  serverHost: string;
  licensePort: number;
  vendorDaemonPort?: number;
  serverTimeZone: string;
  features: string[];
  // restartNumber: number;
}
// ///////////////////////////////////////////////////////
// License Log Entries (OUT, IN, DENIED, UNSUPPORTED)   //
// ///////////////////////////////////////////////////////
interface LicenseLogEntry {
  timestamp: string;    // "2025-07-18 10:23:59" or "10:23:59"
  vendor: string;       // e.g., "lmgrd" or "galaxylm"
  event: string;        // "OUT", "IN", "DENIED", "UNSUPPORTED"
  feature: string;      // "CAD", "SIM", "VIZ", "WEB", "WHATEVER"
  user: string;         // User who checked out the license 
  host: string;         // Host from which the license was checked out
  message?: string;     // optional reason for DENIED or UNSUPPORTED
}

// ///////////////////////////////////////////////////////
//                User License Session                  //
// ///////////////////////////////////////////////////////
interface LicenseLogSession {
  user: string;
  feature: string;
  host: string;
  vendor: string;                   // Vendor Daemon or Service Name
  checkoutTime: string | null;      // ISO timestamp
  // checkoutIndex: number;         // Index of the OUT in original logEntries
  checkinTime?: string | null;      // Some Sessions are not closed
  // checkinIndex?: number;         // Index of the IN
  durationSeconds?: number;         // Calculated Session Duration
  openSession:boolean;              // Session does not hav a corresponding IN event
  rejectedEvent?: boolean;          // Capture DENIED AND UNSUPPORTED Events
  unmatchedEvent?: boolean;         // IN event without an OUT event
  message?: string;                 // Error messages
}

// ///////////////////////////////////////////////////////
//           License Server Info (Optional)             //
// ///////////////////////////////////////////////////////
const extractLicenseServerInfo = (lines: string[]): LicenseLogServerInfo => {
  // Server Information
  const serverInfo: LicenseLogServerInfo = {
    startTime: '',
    serverVersion: '',
    serverHost: '',
    serverTimeZone: '',
    licensePort: -1,
    vendorDaemonPort: -1,
    features: [],
    // restartNumber: -1,
  };
  
  // Grabbing Server Details.  Most lines will be skipped
  for (const line of lines) {
    if (line.includes("(lmgrd)")) {
  
      // Server HOST and VERSION
      if (line.includes("FlexNet Licensing")){
        const match = line.match(/FlexNet Licensing \(([^)]+)\) started on ([^(]+)/);
        if (match) {
          serverInfo.serverVersion = match[1];
          serverInfo.serverHost = match[2].trim();
        }
      }

      // Server TIME ZONE and START TIME
      if (line.includes("Start-Date:")){
        const match = line.match(/Start-Date: (.+)$/);
        if (match) {
          // TimeZone
          const timeStampParts = match[1].trim().split(' ');
          serverInfo.serverTimeZone = timeStampParts[timeStampParts.length -1];

          // Luxon does not support time zones like 'EDT'
          // Manually Remove the zone
          const timeNoZone = match[1].trim().replace(/\s[A-Z]{3,4}$/,'');
          const dt = DateTime.fromFormat(timeNoZone, "EEE LLL dd yyyy HH:mm:ss");

          serverInfo.startTime = dt.toFormat('yyyy-MM-dd HH:mm:ss')
          // serverInfo.restartNumber = serverRestarts++;
        }
      }

      // LICENSE PORT
      if (line.includes("Listening port:")) {
        const match = line.match(/Listening port: (\d+)/);
        if (match) serverInfo.licensePort = parseInt(match[1], 10);
      }

      // VENDOR DAEMON PORT
      if (line.includes("vendor daemon port")) {
        const match = line.match(/vendor daemon port (\d+)/);
        if (match) serverInfo.vendorDaemonPort = parseInt(match[1], 10);
      }
    }
    // if (line.includes(`(${vendorDaemonName})`)) {}
  }
  
  return serverInfo;

};

// ///////////////////////////////////////////////////////
//                License Line Parser                   //
// ///////////////////////////////////////////////////////
const parseLicenseLine = (line: string): LicenseLogEntry | null => {
  // RegEx to parse license lines
  // const logRegEx = /^ ?(\d{1,2}:\d{2}:\d{2}) \(([^)]+)\) (\w+): "([^"]+)" (\w+)@(.+)$/;
  const logRegEx = /^ ?(\d{1,2}:\d{2}:\d{2}) \(([^)]+)\) (\w+): "([^"]+)"(?: \([^)]+\))? ([\w.-]+)@([\w.-]+)(?:\s*\((.+)\))?/;
  const match = line.match(logRegEx);
  if (match){
    // Use destructing to grab the entry elements from the regex
    const [, timestamp, vendor, event, feature, user, host, message] = match;
    return { timestamp, vendor, event, feature, user, host, message };
  }

  return null;
}

// ///////////////////////////////////////////////////////
//        Date BackFiller for Missing Header            //
// ///////////////////////////////////////////////////////
const backFillDates = (day: DateTime, time: DateTime, entries: LicenseLogEntry[]): LicenseLogEntry[] => {
  let dayCounter:number = 0;    // Track the number of days that no TIMESTAMP was available
  let prevTime = time;          // Set the current TIMESTAMP as a reference
  
  // Reverse the order of the entries to check how many days we need to substract from the Date
  const reversedEntries = [...entries].reverse();

  // Update Each Entry with the TIMESTAMP Date
  reversedEntries.map((entry) => {
    const entryTime = DateTime.fromFormat(entry.timestamp, 'H:mm:ss');

    // Compare Current TIMESTAMP to the Entry time  
    // If the time increases, it's the previous day
    if (entryTime > prevTime) {  
      dayCounter++;
    // If the day state changes from - to +, Change the Day State
    }
    
    // Update the entry timestamp with the new date
    const newDay = day.minus({ days: dayCounter });
    entry.timestamp = `${newDay.toFormat('yyyy-MM-dd')} ${entry.timestamp}`;

    // Update the new reference time to the current entry
    prevTime = entryTime;
    return entry
  });

  // Return the Log Entries to Original Order
  return reversedEntries.reverse();
}

// ///////////////////////////////////////////////////////
//                lmgrd Log Parser                      //
// ///////////////////////////////////////////////////////
const parseLicenseLog = async (filePath: string): Promise<{
  logEntries: LicenseLogEntry[];
  serverInfo?: LicenseLogServerInfo;
}> => {
  // Create a fileStream for the the License Log
  const fileStream = fs.createReadStream(filePath);
  const rline = readline.createInterface({ input: fileStream});

  // Arrays to store header and license events (In's and Out's)
  let serverInfo: LicenseLogServerInfo | undefined;
  const headerLines: string[] = [];
  let logEntries: LicenseLogEntry[] = [];
  let licenseSection = false;
  // Set to store unique features the license serves
  const featureSet: Set<string> = new Set();

  // let serverRestarts: number = -1;
  // Date Tracker
  const dateRegEx = /^ ?(\d{1,2}:\d{2}:\d{2}) ([^)]+)\) TIMESTAMP (\d{1,2}\/\d{1,2}\/\d{4})$/;
  let currentDate:string =''; 

  // Read each line of the log file extracting header and license events
  for await (const line of rline) {
    // Header Lines are defined as lines above license pulls(OUT) and returns(IN)
    if (line.includes('OUT:') || line.includes('IN:') || line.includes('UNSUPPORTED:') || line.includes('DENIED:')) {
      if(!licenseSection) {
        serverInfo = extractLicenseServerInfo(headerLines);
        licenseSection = true;
        
        // Extract the Date from the Server Info
        currentDate = serverInfo.startTime.split(' ')[0];   // => "2025-07-18"
      }
      
      // Extract Information out of the license event
      const parsedEntry = parseLicenseLine(line);
      if (parsedEntry) {
        // Add the feature to the Set
        if (parsedEntry.feature) {
          featureSet.add(parsedEntry.feature);
        }       

        // Header is Missing if currentDate is not available
        if (currentDate) {
          // Append the Date to the timestamp
          parsedEntry.timestamp = `${currentDate} ${parsedEntry.timestamp}`;
        }
        
        // Add parsed entry to array of logEntries
        logEntries.push(parsedEntry);
      }
    
      //  1:57:00 (lmgrd) TIMESTAMP 2/1/2025
    } else if(line.includes('TIMESTAMP')) {
      const match = line.match(dateRegEx);
      if (match) {
        // Extract the Date and Time from the TIMESTAMP Entry
        const extractedTime = DateTime.fromFormat(match[1], 'H:mm:ss');
        const extractedDate = DateTime.fromFormat(match[3], 'M/dd/yyyy');
        
        // Check to see if the Header provided us a date
        if(!currentDate) {
          // Backfill current entries
          logEntries = backFillDates(extractedDate, extractedTime, logEntries);
        }
        currentDate = extractedDate.toFormat('yyyy-MM-dd');
      }
    } else {
      headerLines.push(line);
      continue;
    }
  }

  // Add the features to the serverInfo
  if(serverInfo) {
    serverInfo.features = Array.from(featureSet).sort();
  }

  // Use the System Date if no Date exists in the file
  if(!currentDate) {
    if (logEntries.length > 0) {
      // Use 'Today' as the date for the last entry
      const assumedDate = DateTime.local();
      const lastEntry = logEntries[logEntries.length-1];
      // Extract the time from the last entry
      const lastTime = DateTime.fromFormat(lastEntry.timestamp, 'H:mm:ss');
      logEntries = backFillDates(assumedDate, lastTime, logEntries);
    }
  }

  return { logEntries, serverInfo };
}

// ///////////////////////////////////////////////////////
//                User Sessions                         //
// ///////////////////////////////////////////////////////
function buildUserSessions(logEntries: LicenseLogEntry[]): LicenseLogSession[] {
  const sessions: LicenseLogSession[] = [];
  const openSessions: Record<string, LicenseLogSession[]> = {};

  // Enter a session for every entry except INs
  logEntries.forEach((entry, i) => {
    const { timestamp, vendor, event, feature, user, host, message } = entry;         // Deconstruct the Entry
    const key = `${user}@${host}:${feature}`;                                         // Create a Unique Key per Entry
    const eventTime = DateTime.fromFormat(timestamp, 'yyyy-MM-dd HH:mm:ss');          // Standardize the time
    
    // Add the Successful License Checkout
    if (event === 'OUT') {
      const session: LicenseLogSession = {
        user,
        feature,
        host,
        vendor,
        checkoutTime: eventTime.toFormat('yyyy-MM-dd HH:mm:ss'),
        openSession: true,
      };
      // Initialize the key as an Array if it doesn't exist
      if (!openSessions[key]) {
        openSessions[key] = [];
      }
      openSessions[key].push(session);
    
    // Close the License Session
    } else if (event === 'IN') {
      const openList = openSessions[key];

      if (openList && openList.length > 0) {
        // Update the Session checkin Time
        const session = openList.shift();
        if (session) {
          if(session.checkoutTime) {
            const outTime = DateTime.fromFormat(session.checkoutTime, 'yyyy-MM-dd HH:mm:ss');
            const durationSeconds = Math.round(eventTime.diff(outTime, 'seconds').seconds);
            session.durationSeconds = durationSeconds;
          }
          session.checkinTime = eventTime.toFormat('yyyy-MM-dd HH:mm:ss');
          session.openSession = false;
          sessions.push(session);
        }
      // Received an IN event with no corresponding OUT
      } else {
        // No matching OUT found - Unmatched IN event
        const unmatchedSession: LicenseLogSession = {
          user,
          feature,
          host,
          vendor,
          checkoutTime: eventTime.toFormat('yyyy-MM-dd HH:mm:ss'),
          openSession: false,
          unmatchedEvent: true,
          message: 'Unmatched IN event (No corresponding OUT)'
        };
        sessions.push(unmatchedSession);
      }
    // Log all other events (DENIED, UNSUPPORTED)
    } else {
      const rejectedSession: LicenseLogSession = {
        user,
        feature,
        host,
        vendor,
        checkoutTime: eventTime.toFormat('yyyy-MM-dd HH:mm:ss'),
        openSession: false,
        rejectedEvent: true,
        message,
      }; 
      sessions.push(rejectedSession);
    }
  });

  // Push open sessions
  sessions.push(...Object.values(openSessions).flat());

  return sessions;
}

export {
  LicenseLogEntry,
  LicenseLogServerInfo,
  LicenseLogSession,
  parseLicenseLog,
  parseLicenseLine,
  extractLicenseServerInfo,
  buildUserSessions
};