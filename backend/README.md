# GraphQL License Parser API Documentation

This project provides a GraphQL API server for managing FlexLM license servers and user sessions using **TypeScript**, **MongoDB**, and **Apollo Server**.  The GraphQL Server can be deployed in a local or containerized environment.

--- 
## Table of Contents
- [Features](#features)
- [Prerequisites](#prerequisites)
- [Getting Started](#getting-started)
- [Architecture](#architecture)
- [Schema](#schema)
- [Testing](#testing)
- [Docker](#docker)
- [Contributing](#contributing)
- [License](#license)


## Features
- GraphQL API with Strong Typing
  - Fully typed schema using GraphQL Code Generator
  - End-to-end type safety across resolvers, models, and inputs
- MongoDB Integration
  - Native MongoDB driver with typed collections
- Adapter Pattern for Data Transformation
  - Converts MongoDB documents (_id) -> GraphQL friendly (id)
  - Normalizes data types (e.g. ObjectId -> string)
- Nested Resolvers (Relational Data)
  - server.sessions -> fetch sessions for a server
  - session.server -> resolve parent server
- Batch Mutations
  - Create multiple sessions in a single request (addSessions)
- Input Normalization
  - Handles GraphQL InputMaybe types safely
  - Prevents runtime errors from null values
- Testable Architecture
  - Full Jest coverage for Queries and Mutations
- Containerized GraphQL Production and Development builds

---

## Prerequisites

- Node.js >= 18
- pnpm >= 10
- MongoDB instance (local or cloud)

---

## Getting Started

Follow these steps to set up the project locally:

1. **Install pnpm globally** (if not already installed):

```bash
npm install -g pnpm
```

2. **Clone the Repository**
```bash
git clone https://github.com/appliedpiper/lmparser.git
cd lmparser/backend
```

3. **Install the Dependencies**
```bash
pnpm install
```

4. **Configure Environment Variables**
Create a .env.local file or update the .env in the project root to specify the MongoDB URI, Database Name and GraphQL Port.
```
DOTENV_CONFIG_QUIET=true
GQL_PORT=4000
#Replace the MONGO_URI with your MongoDB connection string
MONGO_URI=mongodb://localhost:27017
DB_NAME=license_monitoring
```

5. **Start the Development Server**
```bash
pnpm dev
```
Your server should now be running at http://localhost:4000/graphql (or the port you specified).

## Architecture
![alt text](./public/GraphQL_Architecture_LicenseAPI.png)


## Schema
LicenseServerInfo
```
type LicenseServerInfo {
  id: ID!
  serverHost: String!
  serverVersion: String!
  licensePort: Int!
  vendorDaemonPort: Int
  serverTimeZone: String!
  features: [String!]!
  sessions: [LicenseSession!]!
}
```

LicenseSession
```
type LicenseSession {
  id: ID!
  serverId: ID!
  user: String!
  feature: String!
  host: String!
  vendor: String
  server: LicenseServerInfo!
  checkoutTime: String
  checkinTime: String
  durationSeconds: Int
  openSession: Boolean!
  rejectedEvent: Boolean
  unmatchedEvent: Boolean
  message: String
}
```

**Example Mutations**

```
mutation AddServer($serverInfo: LicenseServerInfoInput!) {
  addServer(serverInfo: $serverInfo) {
    id
    startTime
    serverVersion
    serverHost
    licensePort
    vendorDaemonPort
    serverTimeZone
    features
  }
}

# Variables
{
  "serverInfo": {
    "startTime": "2026-04-01 00:00:00",
    "serverVersion": "v11.11.11 build 123456 x64_linux",
    "serverHost": "xyza12345678",
    "licensePort": 1000,
    "vendorDaemonPort": 12345,
    "serverTimeZone": "PST",
    "features": [
      "CAD",
      "SIM",
      "ANALYZE"
    ]
  }
}

mutation AddSessions($sessions: [LicenseSessionInput!]!) {
  addSessions(sessions: $sessions) {
    id
    serverId
  }
}

# Variables
{
  "sessions": [
    {
      "serverId": "693ada3c01655c8f3f115734",
      "user": "bob",
      "feature": "cad",
      "host": "myComp",
      "checkoutTime": "2025-06-01 00:00:00",
      "checkinTime": "2025-06-01 01:00:00",
      "openSession": false
    }
  ]
}
```

**Example Queries**
From http://localhost:4000/graphql or your specified port in the 
```
query Servers {
  servers {
    id
    startTime
    serverVersion
    serverHost
    licensePort
    vendorDaemonPort
  }
}

query Sessions {
  sessions {
    id
    serverId
    user
    feature
    host
    vendor
    server {
      id
      licensePort
      vendorDaemonPort
    }
    checkoutTime
    checkinTime
    durationSeconds
    openSession
    rejectedEvent
    unmatchedEvent
    message
  }
}

```

**Seeding the Database**
Examine /src/__tests__/mutations.test.ts for examples of how to parse and leverage the API to insert example data into the database using the lmparsers generateLicenseLog.  If a .log file is available it can be passed directly to the test function createLicenseFixtures.  

TODO: 04/06/2026 Develop Frontend Application to provide file loader to visualize license session data


**Customizing the Schema**
Update the schema as desired (/src/schema), creating new types, scalars, queries and mutations.  After you make changes be sure to stop the GraphQL server and run:

```bash
pnpm generate
```

This will create the new TypeScript Types from the GraphQL Schema in /src/__generated__/types.ts.  /src/schema/typeDefs.ts imports all sub-schemas.  


## Testing
JEST is configured for Typescript.  Example test cases are located in /src/__tests__/*.test.ts.  Tests and coverage report can be executed by running:

```bash
pnpm test
```

## Docker
To improve the deployment process I included a Dockerfile and docker-compose.yml to fully containerize a production or development environments.  

```bash
# Development mode with hot reload
docker-compose up graphql-dev --build

# Production mode
docker-compose up graphql-prod --build
```

## Contributing

1. Fork the repository
2. Create a feature branch (git checkout -b feature/my-feature)
3. Commit your changes (git commit -m 'Add new feature')
4. Push to the branch (git push origin feature/my-feature)
5. Open a pull request

## License
This project is licensed under the MIT License - see the [LICENSE](./LICENSE) file for details.