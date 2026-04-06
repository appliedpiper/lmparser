import { ApolloServer } from '@apollo/server';
import { typeDefs } from '@/schema/typeDefs';
import { resolvers } from '@/resolvers/resolvers';
import type { Context } from '@/context/context';

let apolloServer: ApolloServer<Context> | null = null;

export function getApolloServer(): ApolloServer<Context> {
  if (!apolloServer) {
    apolloServer = new ApolloServer<Context>({
      typeDefs,
      resolvers,
    });
  }

  return apolloServer;
}
