// ////////////////////////////////////////////
//      Extract Data Helper
// ////////////////////////////////////////////
export function extractGqlData<T>(result: any): T {
  if (result.errors) {
    throw new Error(`GraphQL Errors: ${JSON.stringify(result.errors)}`);
  }
  return result.body.singleResult.data as T;
}