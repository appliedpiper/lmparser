// Add Server mutation used in multiple test suites
export const ADD_SERVER = `
  mutation AddServer($info: LicenseServerInfoInput!) {
    addServer(serverInfo: $info) {
      id
      serverHost
      serverVersion
      licensePort
      vendorDaemonPort
      features
    }
  }
`;

// Retrieve Server query
export const GET_SERVER = `
  query GetServer($id: ID!) {
    server(id: $id) {
      id
      serverHost
      serverVersion
      licensePort
      vendorDaemonPort
      features
    }
  }
`;

// Retrieve Servers query
export const GET_SERVERS = `
  query GetServers {
    servers {
      id
      serverHost
      serverVersion
      licensePort
      vendorDaemonPort
      features
    }
  }
`;

export const GET_SERVER_WITH_SESSIONS = `
  query GetServerWithSessions($id: ID!) {
    server(id: $id) {
      id
      serverHost
      serverVersion
      licensePort
      vendorDaemonPort
      features
      sessions {
        id
        user
        host
      }
    }
  }
`;