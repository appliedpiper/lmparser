import { getApolloServer } from './apollo';
import { connectMongo, disconnectMongo } from './mongo';

beforeAll(async () => {
  await connectMongo();
  getApolloServer();
});

afterAll(async () => {
  await disconnectMongo();
});
