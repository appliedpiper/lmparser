import { parseLicenseLine, extractLicenseServerInfo, parseLicenseLog, buildUserSessions, LicenseLogEntry, LicenseLogServerInfo } from "../src/lmparser";
import { generateLicenseLog } from '../utils/generateMockLicenseLog';
import { DateTime } from 'luxon';

  // ///////////////////////////////////////////////////////////////
  //                    Parsing License Lines                     //
  // ///////////////////////////////////////////////////////////////
describe('parseLicenseLine', () => {
    it('Parses IN event', () => {
    const line = '10:24:03 (galaxylm) IN: "GEX-Pro" userB@DESKTOP-XYZ';
    const result = parseLicenseLine(line);

    expect(result).toEqual({
      timestamp: '10:24:03',
      vendor: 'galaxylm',
      event: 'IN',
      feature: 'GEX-Pro',
      user: 'userB',
      host: 'DESKTOP-XYZ',
      message: undefined
    });
  });
  
  it('Parses OUT event', () => {
    const line = ' 9:24:03 (galaxylm) OUT: "GEX-Pro" user.A@DESKTOP-ABC';
    const result = parseLicenseLine(line);

    expect(result).toEqual({
      timestamp: '9:24:03',
      vendor: 'galaxylm',
      event: 'OUT',
      feature: 'GEX-Pro',
      user: 'user.A',
      host: 'DESKTOP-ABC',
      message: undefined
    });
  });

  it('Parses UNSUPPORTED Event with Message', () => {
    const line = '1:11:49 (galaxylm) UNSUPPORTED: "SPM" (PORT_AT_HOST_PLUS   ) myuser@my.domain.com  (License server system does not support this feature. (-18,327))';
    const result = parseLicenseLine(line);
    expect(result).toEqual({
      timestamp: '1:11:49',
      vendor: 'galaxylm',
      event: 'UNSUPPORTED',
      feature: 'SPM',
      user: 'myuser',
      host: 'my.domain.com',
      message: 'License server system does not support this feature. (-18,327)'
    });
  });

  it('Parses DENIED Event with Message', () => {
    const line = '13:11:51 (galaxylm) DENIED: "GEX-Init" employee1@companycomp  (License client time zone not authorized for license rights. (-188,351))';
    const result = parseLicenseLine(line);
    expect(result).toEqual({
      timestamp: '13:11:51',
      vendor: 'galaxylm',
      event: 'DENIED',
      feature: 'GEX-Init',
      user: 'employee1',
      host: 'companycomp',
      message: 'License client time zone not authorized for license rights. (-188,351)'
    });
  });

  it('Returns null for line with useless information', () => {
    const line = 'Some random garbage line';
    const result = parseLicenseLine(line);
    expect(result).toBeNull();
  });

});

// ///////////////////////////////////////////////////////////////
//                    Extracting Server Info                    //
// ///////////////////////////////////////////////////////////////
describe('extractLicenseServerInfo', () => {
  it('Extracts License Server Details from the Log Header', () => {
    const headerLines = [
      '10:02:27 (lmgrd) Server\'s System Date and Time: Fri Jul 18 2025 10:02:27 EDT',
      '10:02:27 (lmgrd) Changing message security level from -1 to 0',
      '10:02:27 (lmgrd) SLOG: Summary LOG statistics is enabled.',
      '10:02:27 (lmgrd) FlexNet Licensing (v11.19.6.0 build 293152 x64_linux) started on abcd1234ef56 (linux) (7/18/2025)',
      '10:02:27 (lmgrd) Copyright (c) 1988-2024 Flexera. All Rights Reserved.',
      '10:02:27 (lmgrd) World Wide Web:  http://www.flexerasoftware.com',
      '10:02:27 (lmgrd) License file(s): /opt/galaxy/galaxylm/galaxylm.lic',
      '10:02:27 (lmgrd) lmgrd tcp-port 27000',
      '10:02:27 (lmgrd) (@lmgrd-SLOG@) ===============================================',
      '10:02:27 (lmgrd) (@lmgrd-SLOG@) === LMGRD ===',
      '10:02:27 (lmgrd) (@lmgrd-SLOG@) Start-Date: Fri Jul 18 2025 10:02:27 EDT',
      '10:02:27 (lmgrd) (@lmgrd-SLOG@) PID: 1',
      '10:02:27 (lmgrd) (@lmgrd-SLOG@) LMGRD Version: v11.19.6.0 build 293152 x64_linux ( build 293152 (ipv6))',
      '10:02:27 (lmgrd) (@lmgrd-SLOG@)',
      '10:02:27 (lmgrd) (@lmgrd-SLOG@) === Network Info ===',
      '10:02:27 (lmgrd) (@lmgrd-SLOG@) Listening port: 27000',
      '10:02:27 (lmgrd) (@lmgrd-SLOG@)',
      '10:02:27 (lmgrd) (@lmgrd-SLOG@) === Startup Info ===',
      '10:02:27 (lmgrd) (@lmgrd-SLOG@) Server Configuration: Single Server',
      '10:02:27 (lmgrd) (@lmgrd-SLOG@) Command-line options used at LS startup: -z -c /opt/galaxy/galaxylm/galaxylm.lic -l /opt/galaxy/lmlogs/lmgrd_debug.log',
      '10:02:27 (lmgrd) (@lmgrd-SLOG@) License file(s) used:  /opt/galaxy/galaxylm/galaxylm.lic',
      '10:02:27 (lmgrd) (@lmgrd-SLOG@) ===============================================',
      '10:02:27 (lmgrd) Starting vendor daemons ...',
      '10:02:27 (lmgrd) Starting vendor daemon at port 43550',
      '10:02:27 (lmgrd) Using vendor daemon port 43550 specified in license file',
    ];

    const result = extractLicenseServerInfo(headerLines);
    expect(result).toEqual({
      serverVersion: 'v11.19.6.0 build 293152 x64_linux',
      serverHost: 'abcd1234ef56',
      startTime: '2025-07-18 10:02:27',
      serverTimeZone: 'EDT',
      licensePort: 27000,
      vendorDaemonPort: 43550,
      features: [],
    });
  });

  it('Returns Defaults when values are missing', () => {
    const result = extractLicenseServerInfo([]);
    expect(result).toEqual({
      serverVersion: '',
      serverHost: '',
      startTime: '',
      serverTimeZone: '',
      licensePort: -1,
      vendorDaemonPort: -1,
      features: [],
    });
  });

  it('Correctly Applies Regex for Incomplete Header Lines', () => {
    const result = extractLicenseServerInfo([
      '10:02:27 (lmgrd) FlexNet Licensing',
      '10:02:27 (lmgrd) (@lmgrd-SLOG@) Start-Date:',
      '10:02:27 (lmgrd) (@lmgrd-SLOG@) Listening port:',
      '10:02:27 (lmgrd) Using vendor daemon port specified in license file',
    ]);
    expect(result).toEqual({
      serverVersion: '',
      serverHost: '',
      startTime: '',
      serverTimeZone: '',
      licensePort: -1,
      vendorDaemonPort: -1,
      features: [],
    });
  });
});

// ///////////////////////////////////////////////////////////////
//                    Parse License Log                         //
// ///////////////////////////////////////////////////////////////
describe('parseLicenseLog', () => {
  it('Parses a Log with ServerInfo and License Entries', async () => {
    const logPath = './licenselogs/debug.log';
    const result = await parseLicenseLog(logPath);

    // Check Server Info Extraction
    expect(result.serverInfo).toEqual({
      serverVersion: 'v11.19.6.0 build 293152 x64_linux',
      serverHost: 'abcd1234ef56',
      startTime: '2025-07-18 10:02:27',
      serverTimeZone: 'EDT',
      licensePort: 27000,
      vendorDaemonPort: 43550,
      features: ['AUTH', 'GENE', 'GEX-Init', 'GEX-Pro', 'SPM', 'SYA', 'TDR'],
    });

    // Check the feature list does not have duplicates
    const gexOccurrences = result.serverInfo?.features.filter((f => f === 'GEX-Pro')).length;
    expect(gexOccurrences).toBe(1);
  
    // Check the number of license events
    expect(result.logEntries).toHaveLength(8);
  
    // Check an UNSUPPORTED event
    expect(result.logEntries[0]).toEqual({
      timestamp: '2025-07-18 10:23:59',
      vendor: 'galaxylm',
      event: 'UNSUPPORTED',
      feature: 'GEX-Init',
      user: 'userA',
      host: 'DESKTOP-ABC',
      message: 'No such feature exists. (-5,346)',
    });

    expect(result.logEntries[1]).toEqual({
      timestamp: '2025-07-18 10:24:03',
      vendor: 'galaxylm',
      event: 'OUT',
      feature: 'GEX-Pro',
      user: 'userA',
      host: 'DESKTOP-ABC',
      message: undefined,
    });

    expect(result.logEntries[result.logEntries.length -1]).toEqual({
      timestamp: '2025-07-19 13:59:03',
      vendor: 'galaxylm',
      event: 'OUT',
      feature: 'GEX-Pro',
      user: 'userA',
      host: 'DESKTOP-ABC',
      message: undefined,
    })
  });

  it("backfills dates correctly when header is missing and TIMESTAMP appears later", async () => {
    const logPath = './licenselogs/backfill.log';

    const { logEntries } = await parseLicenseLog(logPath);

    // Should resolve to 7/18 for first two, 7/19 for last
    expect(logEntries[0].timestamp).toContain("2025-07-18");
    expect(logEntries[1].timestamp).toContain("2025-07-18");
    expect(logEntries[2].timestamp).toContain("2025-07-19");
  });

  it("falls back to system date when no header or TIMESTAMP exists", async () => {
    const logPath = './licenselogs/defaultDate.log';

    const { logEntries } = await parseLicenseLog(logPath);

    // Should use today's date (system date at test time)
    const today = DateTime.local().toFormat("yyyy-MM-dd");
    expect(logEntries[0].timestamp).toContain(today);
  });

  it("Skips invalid parsed entries (parsedEntry = null)", async () => {
    const logPath = './licenselogs/invalid.log';
    const { logEntries } = await parseLicenseLog(logPath);

    // Should have zero entries
    expect(logEntries).toHaveLength(0);
  });

});


  // ///////////////////////////////////////////////////////////////
  //                    Sessions                                  //
  // ///////////////////////////////////////////////////////////////
  describe('buildUserSessions', () => {
    it('✅ Creates a Session from an OUT and IN pair', () => {
      const logEntries: LicenseLogEntry[] = [
        {
          timestamp: '2025-07-18 10:00:00',
          event: 'OUT',
          user: 'alice',
          host: 'pc1',
          feature: 'GEX-Pro',
          vendor: 'galaxylm',
        },
        {
          timestamp: '2025-07-18 11:00:00',
          event: 'IN',
          user: 'alice',
          host: 'pc1',
          feature: 'GEX-Pro',
          vendor: 'galaxylm',
        },
      ];

      const sessions = buildUserSessions(logEntries);
      expect(sessions).toHaveLength(1);
      expect(sessions[0]).toMatchObject({
        user: 'alice',
        feature: 'GEX-Pro',
        openSession: false,
        durationSeconds: 3600,
      });
    });

    it('⏳ Creates an Open Session when no IN Event is found', () => {
      const logEntries: LicenseLogEntry[] = [
        {
          timestamp: '2025-07-18 12:00:00',
          event: 'OUT',
          user: 'bob',
          host: 'pc2',
          feature: 'SYA',
          vendor: 'galaxylm',
        },
      ];

      const sessions = buildUserSessions(logEntries);
      expect(sessions).toHaveLength(1);
      expect(sessions[0]).toMatchObject({
        user: 'bob',
        feature: 'SYA',
        openSession: true,
      });
      expect(sessions[0].checkinTime).toBeUndefined();

    });

    it('Handles Multiple Users and Sessions Correctly', () => {
      const logEntries: LicenseLogEntry[] = [
        {
          timestamp: '2025-07-18 08:00:00',
          event: 'OUT',
          user: 'charlie',
          host: 'pc3',
          feature: 'GEX-Pro',
          vendor: 'galaxylm',
        },
        {
          timestamp: '2025-07-18 08:30:00',
          event: 'IN',
          user: 'charlie',
          host: 'pc3',
          feature: 'GEX-Pro',
          vendor: 'galaxylm',
        },
        {
          timestamp: '2025-07-18 09:00:00',
          event: 'OUT',
          user: 'charlie',
          host: 'pc2',
          feature: 'GEX-Pro',
          vendor: 'galaxylm',
        },
      ];

      const sessions = buildUserSessions(logEntries);
      expect(sessions).toHaveLength(2);
      expect(sessions[0].openSession).toBe(false);
      expect(sessions[1].openSession).toBe(true);
    });

    it('Correctly Captures IN/OUT Pairing + 🚫DENIED and 🚫UNSUPPORTED Events', () => {
      const logEntries: LicenseLogEntry[] = [
        {
          timestamp: '2025-08-07 08:00:00',
          vendor: 'lmgrd',
          event: 'OUT',
          feature: 'GEX-Pro',
          user: 'alice',
          host: 'workstation01',
        },
        {
          timestamp: '2025-08-07 09:00:00',
          vendor: 'lmgrd',
          event: 'DENIED',
          feature: 'SPM',
          user: 'bob',
          host: 'workstation02',
          message: 'No license available',
        },
        {
          timestamp: '2025-08-07 10:00:00',
          vendor: 'lmgrd',
          event: 'UNSUPPORTED',
          feature: 'INIT',
          user: 'carol',
          host: 'workstation03',
          message: 'Unsupported license version',
        },
        {
          timestamp: '2025-08-07 11:00:00',
          vendor: 'lmgrd',
          event: 'IN',
          feature: 'GEX-Pro',
          user: 'alice',
          host: 'workstation01',
        },
      ];

      const sessions = buildUserSessions(logEntries);

      // Should only produce one session (alice)
      expect(sessions).toHaveLength(3);

      // Ensure All Users exist
      const users = sessions.map((s) => s.user);
      expect(users).toContain('bob');
      expect(users).toContain('carol');
      expect(users).toContain('alice');

      // Validate session pairing
      expect(sessions[2].user).toBe('alice');
      expect(sessions[2].feature).toBe('GEX-Pro');
      expect(sessions[2].openSession).toBe(false);
      expect(sessions[2].checkinTime).toBeDefined();
      expect(sessions[2].durationSeconds).toBeDefined();

      // Validate DENIED Event
      expect(sessions[0]).toMatchObject({
        user: 'bob',
        feature: 'SPM',
        host: 'workstation02',
        vendor: 'lmgrd',
        checkoutTime: '2025-08-07 09:00:00',
        openSession: false,
        rejectedEvent: true,
        message: 'No license available'
      });

      // Validate UNSUPPORTED Event
      expect(sessions[1]).toMatchObject({
        user: 'carol',
        feature: 'INIT',
        host: 'workstation03',
        vendor: 'lmgrd',
        openSession: false,
        rejectedEvent: true,
        message: 'Unsupported license version'
      });
    });

    it('⚠ Correctly Flags an unmatched IN event', () => {
      const logEntries: LicenseLogEntry[] = [
        { event: 'IN', timestamp: '2025-07-18 13:00:00', user: 'dave', feature: 'CAD', host: 'host4', vendor: 'lmgrd' },
      ];

      const sessions = buildUserSessions(logEntries);

      expect(sessions).toHaveLength(1);
      expect(sessions[0]).toMatchObject({
        user: 'dave',
        feature: 'CAD',
        checkoutTime: '2025-07-18 13:00:00',
        openSession: false,
        unmatchedEvent: true,
        message: 'Unmatched IN event (No corresponding OUT)',
      });


    });
  });
  // ///////////////////////////////////////////////////////////////
  //                    Mock License Generator                    //
  // ///////////////////////////////////////////////////////////////
  describe('Mock License Generator', () => {
    const headerInfo: LicenseLogServerInfo = {
      startTime: '2025-06-01 00:00:00',
      serverVersion: 'v11.19.6.0 build 293152 x64_linux',
      serverHost: 'abcd1234ef56',
      licensePort: 27000,
      vendorDaemonPort: 12345,
      serverTimeZone: 'PST',
      features: [],
    };
    
    it('Generate the Number of Specified Events', async () => {
      const logPath = generateLicenseLog({
        outputFilePath: './licenselogs/test.log',
        numSessions: 3,
        numOpenSessions: 2,
        numRejected: 3,
        numUnmatchedIns: 1,
        headerInfo,
      });

      const { logEntries } = await parseLicenseLog(logPath);
      const sessions = buildUserSessions(logEntries);

      expect(logEntries.length).toBe(12);
      expect(sessions.length).toBe(9);
    });

    it('Creates a log without optional parameters', async () => {
      const logPath = generateLicenseLog({
        outputFilePath: './licenselogs/test2.log',
        numSessions: 5,
      });

      const { logEntries } = await parseLicenseLog(logPath);
      const sessions = buildUserSessions(logEntries);

      expect(logEntries.length).toBe(10);
      expect(sessions.length).toBe(5);
    });
  });