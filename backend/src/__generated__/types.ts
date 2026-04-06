import type { GraphQLResolveInfo, GraphQLScalarType, GraphQLScalarTypeConfig } from 'graphql';
export type Maybe<T> = T | null | undefined;
export type InputMaybe<T> = T | null | undefined;
export type Exact<T extends { [key: string]: unknown }> = { [K in keyof T]: T[K] };
export type MakeOptional<T, K extends keyof T> = Omit<T, K> & { [SubKey in K]?: Maybe<T[SubKey]> };
export type MakeMaybe<T, K extends keyof T> = Omit<T, K> & { [SubKey in K]: Maybe<T[SubKey]> };
export type MakeEmpty<T extends { [key: string]: unknown }, K extends keyof T> = { [_ in K]?: never };
export type Incremental<T> = T | { [P in keyof T]?: P extends ' $fragmentName' | '__typename' ? T[P] : never };
export type RequireFields<T, K extends keyof T> = Omit<T, K> & { [P in K]-?: NonNullable<T[P]> };
/** All built-in and custom scalars, mapped to their actual values */
export type Scalars = {
  ID: { input: string; output: string; }
  String: { input: string; output: string; }
  Boolean: { input: boolean; output: boolean; }
  Int: { input: number; output: number; }
  Float: { input: number; output: number; }
  /** Custom Date Scalar */
  Date: { input: Date; output: Date; }
  /** Custom Email Scalar that validates string is a valid email */
  Email: { input: string; output: string; }
};

/** # GraphQL schema for License Server Information */
export type LicenseServerInfo = {
  __typename?: 'LicenseServerInfo';
  /** All Available features present on the License Server */
  features: Array<Scalars['String']['output']>;
  /** License Server ID */
  id: Scalars['ID']['output'];
  /** License Server Port */
  licensePort: Scalars['Int']['output'];
  /** License Server Hostname */
  serverHost: Scalars['String']['output'];
  /** License Server Time Zone */
  serverTimeZone: Scalars['String']['output'];
  /** License Server Version */
  serverVersion: Scalars['String']['output'];
  /** Sessions managed by this License Server */
  sessions: Array<LicenseSession>;
  /** License Server Start Time in ISO format */
  startTime: Scalars['String']['output'];
  /** Vendor Daemon Port */
  vendorDaemonPort?: Maybe<Scalars['Int']['output']>;
};

export type LicenseServerInfoInput = {
  /** All Available features present on the License Server */
  features: Array<Scalars['String']['input']>;
  /** License Server Port */
  licensePort: Scalars['Int']['input'];
  /** License Server Hostname */
  serverHost: Scalars['String']['input'];
  /** License Server Time Zone */
  serverTimeZone: Scalars['String']['input'];
  /** License Server Version */
  serverVersion: Scalars['String']['input'];
  /** License Server Start Time in ISO format */
  startTime: Scalars['String']['input'];
  /** Vendor Daemon Port */
  vendorDaemonPort?: InputMaybe<Scalars['Int']['input']>;
};

/** Details about a User's license session. */
export type LicenseSession = {
  __typename?: 'LicenseSession';
  /** Time when the license was checked back in. Not all sessions are closed. */
  checkinTime?: Maybe<Scalars['String']['output']>;
  /** ISO timestamp. Time when the license was checked out */
  checkoutTime?: Maybe<Scalars['String']['output']>;
  /** Duration of the session in seconds */
  durationSeconds?: Maybe<Scalars['Int']['output']>;
  /** Feature accessed during the session */
  feature: Scalars['String']['output'];
  /** Hostname from which the session was initiated */
  host: Scalars['String']['output'];
  /** Session ID */
  id: Scalars['ID']['output'];
  /** Error message associated with the session, if any */
  message?: Maybe<Scalars['String']['output']>;
  /** Session does not have a corresponding IN event */
  openSession: Scalars['Boolean']['output'];
  /** DENIED and UNSUPPORTED event */
  rejectedEvent?: Maybe<Scalars['Boolean']['output']>;
  /** License Server managing the session */
  server: LicenseServerInfo;
  /** # Foreign Key to LicenseServerInfo */
  serverId: Scalars['ID']['output'];
  /** IN event without an OUT event */
  unmatchedEvent?: Maybe<Scalars['Boolean']['output']>;
  /** User associated with the session */
  user: Scalars['String']['output'];
  /** Background process managing the license session */
  vendor?: Maybe<Scalars['String']['output']>;
};

export type LicenseSessionInput = {
  /** Time when the license was checked back in. Not all sessions are closed. */
  checkinTime?: InputMaybe<Scalars['String']['input']>;
  /** ISO timestamp. Time when the license was checked out */
  checkoutTime?: InputMaybe<Scalars['String']['input']>;
  /** Duration of the session in seconds */
  durationSeconds?: InputMaybe<Scalars['Int']['input']>;
  /** Feature accessed during the session */
  feature: Scalars['String']['input'];
  /** Hostname from which the session was initiated */
  host: Scalars['String']['input'];
  /** Error message associated with the session, if any */
  message?: InputMaybe<Scalars['String']['input']>;
  /** Session does not have a corresponding IN event */
  openSession?: InputMaybe<Scalars['Boolean']['input']>;
  /** DENIED and UNSUPPORTED event */
  rejectedEvent?: InputMaybe<Scalars['Boolean']['input']>;
  serverId: Scalars['ID']['input'];
  /** IN event without an OUT event */
  unmatchedEvent?: InputMaybe<Scalars['Boolean']['input']>;
  /** User associated with the session */
  user: Scalars['String']['input'];
  /** Background process managing the license session */
  vendor?: InputMaybe<Scalars['String']['input']>;
};

export type Mutation = {
  __typename?: 'Mutation';
  addServer: LicenseServerInfo;
  addSession: LicenseSession;
  addSessions: Array<LicenseSession>;
};


export type MutationAddServerArgs = {
  serverInfo: LicenseServerInfoInput;
};


export type MutationAddSessionArgs = {
  session: LicenseSessionInput;
};


export type MutationAddSessionsArgs = {
  sessions: Array<LicenseSessionInput>;
};

export type Query = {
  __typename?: 'Query';
  /** Retrieve a specific License Server by ID */
  server?: Maybe<LicenseServerInfo>;
  /** Retrieve all License Servers */
  servers: Array<LicenseServerInfo>;
  /** Retrieve a specific License Session by ID */
  session?: Maybe<LicenseSession>;
  /** Retrieve all License Sessions */
  sessions: Array<LicenseSession>;
};


export type QueryServerArgs = {
  id: Scalars['ID']['input'];
};


export type QuerySessionArgs = {
  id: Scalars['ID']['input'];
};



export type ResolverTypeWrapper<T> = Promise<T> | T;


export type ResolverWithResolve<TResult, TParent, TContext, TArgs> = {
  resolve: ResolverFn<TResult, TParent, TContext, TArgs>;
};
export type Resolver<TResult, TParent = Record<PropertyKey, never>, TContext = Record<PropertyKey, never>, TArgs = Record<PropertyKey, never>> = ResolverFn<TResult, TParent, TContext, TArgs> | ResolverWithResolve<TResult, TParent, TContext, TArgs>;

export type ResolverFn<TResult, TParent, TContext, TArgs> = (
  parent: TParent,
  args: TArgs,
  context: TContext,
  info: GraphQLResolveInfo
) => Promise<TResult> | TResult;

export type SubscriptionSubscribeFn<TResult, TParent, TContext, TArgs> = (
  parent: TParent,
  args: TArgs,
  context: TContext,
  info: GraphQLResolveInfo
) => AsyncIterable<TResult> | Promise<AsyncIterable<TResult>>;

export type SubscriptionResolveFn<TResult, TParent, TContext, TArgs> = (
  parent: TParent,
  args: TArgs,
  context: TContext,
  info: GraphQLResolveInfo
) => TResult | Promise<TResult>;

export interface SubscriptionSubscriberObject<TResult, TKey extends string, TParent, TContext, TArgs> {
  subscribe: SubscriptionSubscribeFn<{ [key in TKey]: TResult }, TParent, TContext, TArgs>;
  resolve?: SubscriptionResolveFn<TResult, { [key in TKey]: TResult }, TContext, TArgs>;
}

export interface SubscriptionResolverObject<TResult, TParent, TContext, TArgs> {
  subscribe: SubscriptionSubscribeFn<any, TParent, TContext, TArgs>;
  resolve: SubscriptionResolveFn<TResult, any, TContext, TArgs>;
}

export type SubscriptionObject<TResult, TKey extends string, TParent, TContext, TArgs> =
  | SubscriptionSubscriberObject<TResult, TKey, TParent, TContext, TArgs>
  | SubscriptionResolverObject<TResult, TParent, TContext, TArgs>;

export type SubscriptionResolver<TResult, TKey extends string, TParent = Record<PropertyKey, never>, TContext = Record<PropertyKey, never>, TArgs = Record<PropertyKey, never>> =
  | ((...args: any[]) => SubscriptionObject<TResult, TKey, TParent, TContext, TArgs>)
  | SubscriptionObject<TResult, TKey, TParent, TContext, TArgs>;

export type TypeResolveFn<TTypes, TParent = Record<PropertyKey, never>, TContext = Record<PropertyKey, never>> = (
  parent: TParent,
  context: TContext,
  info: GraphQLResolveInfo
) => Maybe<TTypes> | Promise<Maybe<TTypes>>;

export type IsTypeOfResolverFn<T = Record<PropertyKey, never>, TContext = Record<PropertyKey, never>> = (obj: T, context: TContext, info: GraphQLResolveInfo) => boolean | Promise<boolean>;

export type NextResolverFn<T> = () => Promise<T>;

export type DirectiveResolverFn<TResult = Record<PropertyKey, never>, TParent = Record<PropertyKey, never>, TContext = Record<PropertyKey, never>, TArgs = Record<PropertyKey, never>> = (
  next: NextResolverFn<TResult>,
  parent: TParent,
  args: TArgs,
  context: TContext,
  info: GraphQLResolveInfo
) => TResult | Promise<TResult>;





/** Mapping between all available schema types and the resolvers types */
export type ResolversTypes = {
  Boolean: ResolverTypeWrapper<Scalars['Boolean']['output']>;
  Date: ResolverTypeWrapper<Scalars['Date']['output']>;
  Email: ResolverTypeWrapper<Scalars['Email']['output']>;
  ID: ResolverTypeWrapper<Scalars['ID']['output']>;
  Int: ResolverTypeWrapper<Scalars['Int']['output']>;
  LicenseServerInfo: ResolverTypeWrapper<LicenseServerInfo>;
  LicenseServerInfoInput: LicenseServerInfoInput;
  LicenseSession: ResolverTypeWrapper<LicenseSession>;
  LicenseSessionInput: LicenseSessionInput;
  Mutation: ResolverTypeWrapper<Record<PropertyKey, never>>;
  Query: ResolverTypeWrapper<Record<PropertyKey, never>>;
  String: ResolverTypeWrapper<Scalars['String']['output']>;
};

/** Mapping between all available schema types and the resolvers parents */
export type ResolversParentTypes = {
  Boolean: Scalars['Boolean']['output'];
  Date: Scalars['Date']['output'];
  Email: Scalars['Email']['output'];
  ID: Scalars['ID']['output'];
  Int: Scalars['Int']['output'];
  LicenseServerInfo: LicenseServerInfo;
  LicenseServerInfoInput: LicenseServerInfoInput;
  LicenseSession: LicenseSession;
  LicenseSessionInput: LicenseSessionInput;
  Mutation: Record<PropertyKey, never>;
  Query: Record<PropertyKey, never>;
  String: Scalars['String']['output'];
};

export interface DateScalarConfig extends GraphQLScalarTypeConfig<ResolversTypes['Date'], any> {
  name: 'Date';
}

export interface EmailScalarConfig extends GraphQLScalarTypeConfig<ResolversTypes['Email'], any> {
  name: 'Email';
}

export type LicenseServerInfoResolvers<ContextType = any, ParentType extends ResolversParentTypes['LicenseServerInfo'] = ResolversParentTypes['LicenseServerInfo']> = {
  features?: Resolver<Array<ResolversTypes['String']>, ParentType, ContextType>;
  id?: Resolver<ResolversTypes['ID'], ParentType, ContextType>;
  licensePort?: Resolver<ResolversTypes['Int'], ParentType, ContextType>;
  serverHost?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  serverTimeZone?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  serverVersion?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  sessions?: Resolver<Array<ResolversTypes['LicenseSession']>, ParentType, ContextType>;
  startTime?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  vendorDaemonPort?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
};

export type LicenseSessionResolvers<ContextType = any, ParentType extends ResolversParentTypes['LicenseSession'] = ResolversParentTypes['LicenseSession']> = {
  checkinTime?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  checkoutTime?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  durationSeconds?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  feature?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  host?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  id?: Resolver<ResolversTypes['ID'], ParentType, ContextType>;
  message?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  openSession?: Resolver<ResolversTypes['Boolean'], ParentType, ContextType>;
  rejectedEvent?: Resolver<Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  server?: Resolver<ResolversTypes['LicenseServerInfo'], ParentType, ContextType>;
  serverId?: Resolver<ResolversTypes['ID'], ParentType, ContextType>;
  unmatchedEvent?: Resolver<Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  user?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  vendor?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
};

export type MutationResolvers<ContextType = any, ParentType extends ResolversParentTypes['Mutation'] = ResolversParentTypes['Mutation']> = {
  addServer?: Resolver<ResolversTypes['LicenseServerInfo'], ParentType, ContextType, RequireFields<MutationAddServerArgs, 'serverInfo'>>;
  addSession?: Resolver<ResolversTypes['LicenseSession'], ParentType, ContextType, RequireFields<MutationAddSessionArgs, 'session'>>;
  addSessions?: Resolver<Array<ResolversTypes['LicenseSession']>, ParentType, ContextType, RequireFields<MutationAddSessionsArgs, 'sessions'>>;
};

export type QueryResolvers<ContextType = any, ParentType extends ResolversParentTypes['Query'] = ResolversParentTypes['Query']> = {
  server?: Resolver<Maybe<ResolversTypes['LicenseServerInfo']>, ParentType, ContextType, RequireFields<QueryServerArgs, 'id'>>;
  servers?: Resolver<Array<ResolversTypes['LicenseServerInfo']>, ParentType, ContextType>;
  session?: Resolver<Maybe<ResolversTypes['LicenseSession']>, ParentType, ContextType, RequireFields<QuerySessionArgs, 'id'>>;
  sessions?: Resolver<Array<ResolversTypes['LicenseSession']>, ParentType, ContextType>;
};

export type Resolvers<ContextType = any> = {
  Date?: GraphQLScalarType;
  Email?: GraphQLScalarType;
  LicenseServerInfo?: LicenseServerInfoResolvers<ContextType>;
  LicenseSession?: LicenseSessionResolvers<ContextType>;
  Mutation?: MutationResolvers<ContextType>;
  Query?: QueryResolvers<ContextType>;
};

