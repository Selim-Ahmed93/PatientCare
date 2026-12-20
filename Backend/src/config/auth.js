import { betterAuth } from "better-auth";

import { env } from "./env.js";
import { createAuthDatabaseAdapter } from "./auth-database.js";

export const createAuth = () => {
  return betterAuth({
    appName: "PatientCare",

    database: createAuthDatabaseAdapter(),

    baseURL: env.BETTER_AUTH_URL,

    secret: env.BETTER_AUTH_SECRET,

    trustedOrigins: [env.FRONTEND_URL],

    emailAndPassword: {
      enabled: true,
      minPasswordLength: 6,
      maxPasswordLength: 128,
      autoSignIn: true,
    },

    user: {
      additionalFields: {
        role: {
          type: "string",
          required: false,
          defaultValue: "USER",
          input: false,
        },

        status: {
          type: "string",
          required: false,
          defaultValue: "ACTIVE",
          input: false,
        },
      },
    },

    session: {
      expiresIn: 60 * 60 * 24 * 7,
      updateAge: 60 * 60 * 24,
    },
  });
};