import * as dotenvFlow from 'dotenv-flow';
import { z } from "zod";

// Specify the .env file to generate TypeScript types for your environment variables
dotenvFlow.config();

// Declare the types for your ENV variables here:
const ENVSchema = z.object({
  GQL_PORT: z.string(),
  MONGO_URI: z.string(),
  DB_NAME: z.string(),
});

export default ENVSchema.parse(process.env);