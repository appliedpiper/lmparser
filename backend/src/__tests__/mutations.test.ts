import { connectMongo, clearMongo, getCollections } from './setup/mongo';
import { getApolloServer } from './setup/apollo';

import { createTestContext } from './setup/testContext';
import type { Context } from '@/context/context'; 

import type { LicenseServerInfo, LicenseServerInfoInput, LicenseSession, LicenseSessionInput } from '@/__generated__/types';
import type { LicenseLogSession } from 'lmparser/src/lmparser';

import { ADD_SERVER } from './graphql/server.gql';
import { ADD_SESSION, ADD_SESSIONS } from './graphql/session.gql';
import { createLicenseFixtures } from './setup/licenseFixtures';
import { extractGqlData } from './helpers/extractGqlData';

// ////////////////////////////////////////////
//      Test State
// ////////////////////////////////////////////
let sessions: LicenseLogSession[];
let serverInfo: LicenseServerInfoInput;
let gqlServer = getApolloServer();
let context: Context;

// ////////////////////////////////////////////
//      Test Setup and Teardown
// ////////////////////////////////////////////

beforeAll(async () => {
  // Connect to In-Memory MongoDB
  await connectMongo();

  // ////////////////////////////////////////////
  //      Create License Server Info & Sessions
  // ////////////////////////////////////////////
  
  // Define License Server
  const headerInfo = {
    startTime: '2025-06-01 00:00:00',
    serverVersion: 'v11.19.6.0 build 293152 x64_linux',
    serverHost: 'abcd1234ef56',
    licensePort: 27000,
    vendorDaemonPort: 12345,
    serverTimeZone: 'PST',
    features: ['CAD', 'AUTH', 'SIM', 'RENDER', 'ANALYZE', 'COMPUTE', 'CLOUD', 'MFG', '3DPRINT'],
  };
  // Define Log Content
  const licenseLogOptions = {
    outputFilePath: `${__dirname.replace(/\\/g, '/')}/logs/mutation.log`,
    numSessions: 100,
    numOpenSessions: 5,
    numRejected: 10,
    numUnmatchedIns: 1,
    headerInfo,
  };

  // Create License Fixtures for Mutation Tests
  ({serverInfo, sessions} = await createLicenseFixtures(licenseLogOptions));
});

beforeEach(async () => {
  // Clear collections before each test
  await clearMongo();
  
  // Reset context
  context = createTestContext();
});

// ////////////////////////////////////////////
//      Mutation Tests
// ////////////////////////////////////////////
describe('Mutations', () => {
  it('➕ addServer', async () => {
    const result = await gqlServer.executeOperation({
      query: ADD_SERVER,
      variables: { info: serverInfo },
    }, { contextValue: context });
  
    const data = extractGqlData<{ addServer: LicenseServerInfo }>(result);

    expect(data.addServer.id).toBeDefined();
    expect(data.addServer.features).toHaveLength(serverInfo.features.length);
    expect(data.addServer.serverHost).toBe(serverInfo.serverHost);
  });

  it('➕ addSession', async () => {
    // Add the server
    const serverResult = await gqlServer.executeOperation(
      { query: ADD_SERVER, variables: { info: serverInfo }, }, 
      { contextValue: context }
    );

    const serverID = extractGqlData<{ addServer: { id: string } }>(serverResult).addServer.id;

    // Pick a session and link serverID
    const sessionToAdd = {
      ...sessions[0],
      serverId: serverID,
    };

    // Add the session
    const sessionResult = await gqlServer.executeOperation(
      { query: ADD_SESSION, variables: { session: sessionToAdd }, }, 
      { contextValue: context }
    );

    const sessionData = extractGqlData<{ addSession: LicenseSession }>(sessionResult);
    expect(sessionData.addSession.serverId).toBe(serverID);
    expect(sessionData.addSession.user).toBe(sessionToAdd.user);
  });

  it('➕ addSession defaults openSession=false when omitted', async () => {
    // Add the server
    const serverResult = await gqlServer.executeOperation(
      { query: ADD_SERVER, variables: { info: serverInfo }, }, 
      { contextValue: context }
    );

    const serverID = extractGqlData<{ addServer: { id: string } }>(serverResult).addServer.id;

    // Build test Sessions (omitting openSession)
    const testSession: LicenseSessionInput =
      {
        user: 'user1',
        feature: 'CAD',
        host: 'host1',
        vendor: 'serviceA',
        serverId: serverID,
        checkoutTime: "2025-02-01 10:00:00",
        openSession: undefined, // ❌ openSession omitted
      };

    const sessionsResult = await gqlServer.executeOperation(
      {
        query: ADD_SESSION,
        variables: { session: testSession },
      },
      { contextValue: context }
    );

    const sessionData = extractGqlData<{ addSession: LicenseSession }>(sessionsResult);

    expect(sessionData.addSession.openSession).toBe(false); // Default value check
  });

  it('➕ addSessions & Links sessions to server', async () => {
    // Add the server
    const serverResult = await gqlServer.executeOperation(
      { query: ADD_SERVER, variables: { info: serverInfo }, }, 
      { contextValue: context }
    );

    const serverID = extractGqlData<{ addServer: { id: string } }>(serverResult).addServer.id;

    // Link serverID to each session
    const sessionsWithServer = sessions.map(session => ({
      ...session,
      serverId: serverID,
    }));

    // Add the sessions
    const sessionsResult = await gqlServer.executeOperation(
      { query: ADD_SESSIONS, variables: { sessions: sessionsWithServer }, }, 
      { contextValue: context }
    );

    // console.log(JSON.stringify(sessionsResult, null, 2));

    const sessionData = extractGqlData<{ addSessions: LicenseSession[] }>(sessionsResult);
    // console.log(sessionData);
    expect(sessionData.addSessions).toHaveLength(sessions.length);
    expect(sessionData.addSessions[0].serverId).toBe(serverID);
  });

  it('➕ addSessions defaults openSession=false when omitted', async () => {
    // Add the server
    const serverResult = await gqlServer.executeOperation(
      { query: ADD_SERVER, variables: { info: serverInfo }, }, 
      { contextValue: context }
    );

    const serverID = extractGqlData<{ addServer: { id: string } }>(serverResult).addServer.id;

    // Build test Sessions (omitting openSession)
    const testSessions: LicenseSessionInput[] =[
      {
        user: 'user1',
        feature: 'CAD',
        host: 'host1',
        vendor: 'serviceA',
        serverId: serverID,
        checkoutTime: "2025-02-01 10:00:00",
        openSession: undefined, // ❌ openSession omitted
      },
      {
        user: "user2",
        feature: "SIM",
        host: "hostB",
        vendor: "serviceA",
        serverId: serverID,
        checkoutTime: "2025-02-01 11:00:00",
        openSession: undefined, // ❌ openSession omitted
      }
    ];

    const sessionsResult = await gqlServer.executeOperation(
      {
        query: ADD_SESSIONS,
        variables: { sessions: testSessions },
      },
      { contextValue: context }
    );

    const sessionData = extractGqlData<{ addSessions: LicenseSession[] }>(sessionsResult);

    expect(sessionData.addSessions).toHaveLength(testSessions.length);
    sessionData.addSessions.forEach((session) => {
      expect(session.openSession).toBe(false); // Default value check
    });

  });
});
