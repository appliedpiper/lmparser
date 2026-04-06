# FlexNet LMGRD License Log Parser

A TypeScript-based parser for **FlexNet / lmgrd license server logs**. 

---

## 🚀 Features

### ✔ Extract Server Metadata
- Server host  
- Server version  
- Start time (normalized to `yyyy-MM-dd HH:mm:ss`)  
- Time zone  
- License and vendor daemon ports  
- Unique list of licensed features 

### ✔ Parse Log Events
For every OUT, IN, DENIED, and UNSUPPORTED line:
- Extract timestamp  
- Vendor daemon name  
- Event type  
- Feature  
- User  
- Host  
- Optional message (reasons for DENIED/UNSUPPORTED)

### ✔ Builds User License Sessions
- Matches OUT ↔ IN events  
- Calculates session durations  
- Identifies:
  - open sessions (OUT without IN)  
  - unmatched IN events  
  - rejected events (DENIED/UNSUPPORTED)  

### 🕒 Timestamp Handling
✔ If the log has a valid header date
  - All timestamps are prefixed with the extracted date.
✔ If the header is missing
  - The parser reconstructs dates using lmgrd TIMESTAMP patterns
  - Backfills dates for all entries

## Installation

```bash
npm install lmparser
```

## 📝 Getting Started
Parsing a log file
```
import { parseLicenseLog, buildUserSessions } from "lmparser";

async function myFunction() {
  const { logEntries, serverInfo } = await parseLicenseLog("./path/to/license.log");
  const sessions = buildUserSessions(logEntries);

  console.log('###################################');
  console.log('#          Server Info           ##');
  console.log('###################################');
  console.log(serverInfo);
  
  console.log('###################################');
  console.log('#       Log Entry Examples       ##');
  console.log('###################################');
  console.log(logEntries.slice(0, 5));

  console.log('###################################');
  console.log('#       Session Examples       ##');
  console.log('###################################');
  console.log(sessions.slice(0, 5));
}

myFunction();
```

---
## 📄 LM API Reference

### parseLicenseLog(filePath: string)
Parses an entire lmgrd log file

Returns
```
{
  logEntries: LicenseLogEntry[];
  serverInfo?: LicenseServerInfo;
}
```

### LicenseLogEntry
interface definition for 1 line entry in a license log file
```
interface LicenseLogEntry {
  timestamp: string;      // "2025-07-18 10:23:59" or auto-backfilled
  vendor: string;         // "lmgrd", "sim", ...
  event: string;          // OUT, IN, DENIED, UNSUPPORTED
  feature: string;        // Feature name
  user: string;           // User checking out the license
  host: string;           // Originating host
  message?: string;       // Optional rejection message
}
```

### LicenseServerInfo
License Server details extracted from the lmgrd header
```
interface LicenseServerInfo {
  startTime: string;
  serverVersion: string;
  serverHost: string;
  licensePort: number;
  vendorDaemonPort: number;
  serverTimeZone: string;
  features: string[];
}
```

### buildUserSessions(logEntries: LicenseLogEntry[])
Generates an array of user sessions based on check OUT/IN events

Returns: LicenseSession[]
```
interface LicenseSession {
  user: string;
  feature: string;
  host: string;
  vendor: string;
  checkoutTime: string | null;
  checkinTime?: string | null;
  durationSeconds?: number;
  openSession: boolean;         // License Checked OUT with no Corresponding IN
  rejectedEvent?: boolean;      // DENIED or UNSUPPORTED event
  unmatchedEvent?: boolean;     // License Checked IN with no preceding OUT
  message?: string;
}
```

### generateMockLicenseLog(options: LogGeneraterOptions)
Generates a license log based on the input interface.

Returns a string of the path to the generated license file.

```
interface LogGeneraterOptions {
  outputFilePath: string;           // Where to save the Log (default: ./licenselogs/test.log)
  numSessions: number;              // OUT followed by IN
  numOpenSessions?: number;         // OUT without IN
  numRejected?: number;             // DENIED OR UNSUPPORTED
  numUnmatchedIns?: number;         // IN without OUT
  headerInfo?: LicenseLogServerInfo;   // License Log Header Information
}
```

### 📂 **Internal Functions**

| Module                     | Purpose                                           |
| -------------------------- | ------------------------------------------------- |
| `extractLicenseServerInfo` | Reads header metadata                             |
| `parseLicenseLine`         | Parses individual OUT/IN/DENIED/UNSUPPORTED lines |
| `backFillDates`            | Reconstructs multi-day timeline                   |
| `generateLicenseLog`       | Creates a mock license log                        |


## 🧪 **Testing**
JEST is configured for Typescript.  Example test cases are located in /tests/*.test.ts.  Tests and coverage report can be executed by running:

```bash
pnpm test
```

## 📜 License
This project is licensed under the MIT License - see the [LICENSE](./LICENSE) file for details.

## Contributing

1. Fork the repository
2. Create a feature branch (git checkout -b feature/my-feature)
3. Commit your changes (git commit -m 'Add new feature')
4. Push to the branch (git push origin feature/my-feature)
5. Open a pull request
