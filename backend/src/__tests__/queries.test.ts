import { getApolloServer } from './setup/apollo';

import { connectMongo, clearMongo } from './setup/mongo';

import { createTestContext } from './setup/testContext';
import type { Context } from '@/context/context';

import { ADD_SERVER, GET_SERVER, GET_SERVERS, GET_SERVER_WITH_SESSIONS } from './graphql/server.gql';
import { ADD_SESSION, ADD_SESSIONS, GET_SESSION, GET_SESSIONS, GET_SESSIONS_WITH_SERVER } from './graphql/session.gql';
import { extractGqlData } from './helpers/extractGqlData';

import type { LicenseServerInfo, LicenseServerInfoInput, LicenseSession } from '@/__generated__/types';
import type { LicenseLogSession } from 'lmparser/src/lmparser';
import { createLicenseFixtures } from './setup/licenseFixtures';

// ////////////////////////////////////////////
//        Test State
// ////////////////////////////////////////////
let gqlServer = getApolloServer();
let sessions: LicenseLogSession[];
let serverInfo: LicenseServerInfoInput;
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
    outputFilePath: `${__dirname.replace(/\\/g, '/')}/logs/query.log`,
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
//      Query Tests
// ////////////////////////////////////////////

describe('🔍 Queries', () => {
  // ////////////////////////////////////////////
  //      Server Tests
  // ////////////////////////////////////////////
  
  it('📥 getServers returns all servers', async () => {
    // Seed Data
    const serverInfo2: LicenseServerInfoInput = {
      startTime: '2025-07-01 00:00:00',
      serverVersion: 'v19',
      serverHost: 'hostB',
      licensePort: 27000,
      vendorDaemonPort: 12345,
      serverTimeZone: 'PST',
      features: ['CAD', 'SIM'],
    };

    // Add Server to Database
    const addServer1 = await gqlServer.executeOperation(
      { query: ADD_SERVER, variables: { info: serverInfo }, },
      { contextValue: context }
    );

    // Add Server to Database
    const addServer2 = await gqlServer.executeOperation(
      { query: ADD_SERVER, variables: { info: serverInfo2 }, },
      { contextValue: context }
    );

    // Perform Get Servers Query
    const queryResult = await gqlServer.executeOperation(
      { query: GET_SERVERS, },
      { contextValue: context }
    );

    // Extract Server ID
    const data = extractGqlData<{servers: LicenseServerInfo[]}>(queryResult);

    expect(data.servers).toHaveLength(2);
    expect(data.servers[0].serverHost).toEqual('abcd1234ef56');
    expect(data.servers[1].serverHost).toEqual('hostB');
  });

  it('📥 getServer returns a single server by id', async () => {
    // Arrange
    const addResult = await gqlServer.executeOperation(
      {
        query: ADD_SERVER,
        variables: { info: serverInfo },
      },
      { contextValue: context }
    );

    const addData = extractGqlData<{ addServer: { id: string } }>(addResult);
    const serverId = addData.addServer.id;

    // Act
    const queryResult = await gqlServer.executeOperation(
      {
        query: GET_SERVER,
        variables: { id: serverId },
      },
      { contextValue: context }
    );

    // Assert
    const data = extractGqlData<{ server: LicenseServerInfo }>(queryResult);

    expect(data.server).toBeDefined();
    expect(data.server.id).toBe(serverId);
    expect(data.server.serverHost).toBe(serverInfo.serverHost);
    expect(data.server.features).toEqual(serverInfo.features);
  });

  // ////////////////////////////////////////////
  //      Session Tests
  // ////////////////////////////////////////////

  it('📥 getSessions returns all sessions', async () => {
    // Arrange: add a server (sessions reference it)
    const addServerResult = await gqlServer.executeOperation(
      { query: ADD_SERVER, variables: { info: serverInfo } },
      { contextValue: context }
    );

    const { addServer } = extractGqlData<{ addServer: { id: string } }>(addServerResult);

    const session1 = {
      serverId: addServer.id,
      user: 'alice',
      feature: 'CAD',
      host: 'hostA',
      vendor: 'serviceA',
      checkoutTime: '2025-07-01 10:00:00',
      durationSeconds: 3600,
      openSession: true,
    };

    const session2 = {
      serverId: addServer.id,
      user: 'bob',
      feature: 'SIM',
      host: 'hostB',
      vendor: 'serviceB',
      checkoutTime: '2025-07-01 11:00:00',
      checkinTime: '2025-07-01 12:00:00',
      durationSeconds: 3600,
      openSession: false,
    };

    await gqlServer.executeOperation(
      { query: ADD_SESSION, variables: { session: session1 } },
      { contextValue: context }
    );

    await gqlServer.executeOperation(
      { query: ADD_SESSION, variables: { session: session2 } },
      { contextValue: context }
    );

    // Act
    const queryResult = await gqlServer.executeOperation(
      { query: GET_SESSIONS },
      { contextValue: context }
    );

    // Assert
    const data = extractGqlData<{ sessions: LicenseSession[] }>(queryResult);

    expect(data.sessions).toHaveLength(2);

    expect(data.sessions[0].id).toBeDefined();
    expect(data.sessions[0].openSession).toBe(true); // default

    expect(data.sessions[1].openSession).toBe(false);
  });
  

  it('📥 getSession returns a single session by id', async () => {
    // Arrange
    const addServerResult = await gqlServer.executeOperation(
      { query: ADD_SERVER, variables: { info: serverInfo } },
      { contextValue: context }
    );

    const { addServer } = extractGqlData<{ addServer: { id: string } }>(
      addServerResult
    );

    const sessionInput = {
      serverId: addServer.id,
      user: 'charlie',
      feature: 'RENDER',
      host: 'hostC',
      vendor: 'serviceC',
      checkoutTime: '2025-07-01 12:00:00',
      checkinTime: '2025-07-01 13:00:00',
      durationSeconds: 3600,
      openSession: false,
    };

    const addSessionResult = await gqlServer.executeOperation(
      { query: ADD_SESSION, variables: { session: sessionInput } },
      { contextValue: context }
    );

    const { addSession } = extractGqlData<{ addSession: { id: string } }>(
      addSessionResult
    );

    // Act
    const queryResult = await gqlServer.executeOperation(
      {
        query: GET_SESSION,
        variables: { id: addSession.id },
      },
      { contextValue: context }
    );

    // Assert
    const data = extractGqlData<{ session: LicenseSession }>(queryResult);

    expect(data.session).toBeDefined();
    expect(data.session.id).toBe(addSession.id);
    expect(data.session.user).toBe('charlie');
    expect(data.session.openSession).toBe(false);
  });

  it('📭 getServer returns null for unknown id', async () => {
    const queryResult = await gqlServer.executeOperation(
      {
        query: GET_SERVER,
        variables: { id: '000000000000000000000000' },
      },
      { contextValue: context }
    );

    const data = extractGqlData<{ server: LicenseServerInfo | null }>(queryResult);
    expect(data.server).toBeNull();
  });

  // ////////////////////////////////////////////
  //      Nested Resolvers
  // ////////////////////////////////////////////

  it('🔗 server.sessions returns sessions for a server', async () => {
    // Arrange: create server
    const addServerResult = await gqlServer.executeOperation(
      { query: ADD_SERVER, variables: { info: serverInfo } },
      { contextValue: context }
    );

    // Extract server id
    const serverID = extractGqlData<{ addServer: { id: string } }>(addServerResult).addServer.id;

    // Link serverID to each session
    const sessionsWithServer = sessions.map(session => ({
      ...session,
      serverId: serverID,
    }));

    // Add license server sessions
    const addSessionsResult = await gqlServer.executeOperation(
      { query: ADD_SESSIONS, variables: { sessions: sessionsWithServer } },
      { contextValue: context }
    );

    // Act: query server WITH nested sessions
    const queryResult = await gqlServer.executeOperation(
      {
        query: GET_SERVER_WITH_SESSIONS,
        variables: { id: serverID },
      },
      { contextValue: context }
    );

    // Assert
    const data = extractGqlData<{
      server: { sessions: Array<{ user: string }> };
    }>(queryResult);

    expect(data.server.sessions).toHaveLength(sessions.length);
  });

  it('🔗 sessions.server returns the server for a session', async () => {
    // 1️⃣ Arrange: create a server
    const addServerResult = await gqlServer.executeOperation(
      { query: ADD_SERVER, variables: { info: serverInfo } },
      { contextValue: context }
    );

    const serverID = extractGqlData<{ addServer: { id: string } }>(addServerResult).addServer.id;

    // 2️⃣ Add sessions linked to the server
    const sessionsWithServer = sessions.map(session => ({
      ...session,
      serverId: serverID,
    }));

    await gqlServer.executeOperation(
      { query: ADD_SESSIONS, variables: { sessions: sessionsWithServer } },
      { contextValue: context }
    );

    // 3️⃣ Act: query sessions with nested server
    const queryResult = await gqlServer.executeOperation(
      {
        query: GET_SESSIONS_WITH_SERVER,
        variables: { serverId: serverID },
      },
      { contextValue: context }
    );

    // 4️⃣ Extract data
    const data = extractGqlData<{
      sessions: Array<{ user: string; server: { id: string; serverHost: string } }>;
    }>(queryResult);

    // 5️⃣ Assert
    expect(data.sessions).toHaveLength(sessions.length);

    data.sessions.forEach(session => {
      expect(session.server).toBeDefined();
      expect(session.server.id).toEqual(serverID);
      expect(session.server.serverHost).toEqual(serverInfo.serverHost);
    });
  });

});
