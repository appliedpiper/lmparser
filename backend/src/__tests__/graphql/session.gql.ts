// AddSession mutation
export const ADD_SESSION = `
  mutation AddSession($session: LicenseSessionInput!) {
    addSession(session: $session) {
      id
      serverId
      user
      feature
      openSession
    }
  }
`;

// AddSessions mutation
export const ADD_SESSIONS = `
  mutation AddSessions($sessions: [LicenseSessionInput!]!) {
    addSessions(sessions: $sessions) {
      id
      serverId
      user
      feature
      openSession
    }
  }
`;

// Retrieve Session query
export const GET_SESSION = `
  query GetSession($id: ID!) {
    session(id: $id) {
      id
      serverId
      user
      feature
      openSession
    }
  }
`;

// Retrieve Sessions query
export const GET_SESSIONS = `
  query GetSessions {
    sessions {
      id
      serverId
      user
      feature
      openSession
    }
  }
`;

// Retrieve Server details with Session
export const GET_SESSIONS_WITH_SERVER = `
  query GetSessionsWithServer {
    sessions {
      id
      serverId
      user
      feature
      openSession
      server {
        id
        serverHost
        serverVersion
        licensePort
      }
    }
  }
`