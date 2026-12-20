import { betterAuth } from "better-auth";
import { createAuthMiddleware, APIError } from "better-auth/api";

import { env } from "./env.js";
import { createAuthDatabaseAdapter } from "./auth-database.js";

export const createAuth = () => {
  return betterAuth({
    appName: "PatientCare",

    database: createAuthDatabaseAdapter(),

    baseURL: env.BETTER_AUTH_URL,

    secret: env.BETTER_AUTH_SECRET,

    trustedOrigins: [env.FRONTEND_URL],

    // Email and Password Authentication
    emailAndPassword: {
      enabled: true,
      minPasswordLength: 6,
      maxPasswordLength: 128,
      autoSignIn: true,
    },

    // Google OAuth Authentication
    socialProviders: {
      google: {
        clientId: env.GOOGLE_CLIENT_ID,
        clientSecret: env.GOOGLE_CLIENT_SECRET,
        prompt: "select_account",
      },
    },

    // Password Validation
    hooks: {
      before: createAuthMiddleware(async (ctx) => {
        if (ctx.path !== "/sign-up/email") {
          return;
        }

        const password = ctx.body?.password;

        if (typeof password !== "string") {
          throw new APIError("BAD_REQUEST", {
            message: "Password is required.",
          });
        }

        if (password.length < 6 || password.length > 128) {
          throw new APIError("BAD_REQUEST", {
            message: "Password must be between 6 and 128 characters.",
          });
        }

        if (!/[A-Z]/.test(password)) {
          throw new APIError("BAD_REQUEST", {
            message: "Password must contain at least one uppercase letter.",
          });
        }

        if (!/[a-z]/.test(password)) {
          throw new APIError("BAD_REQUEST", {
            message: "Password must contain at least one lowercase letter.",
          });
        }
      }),
    },

    // User Role and Account Status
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

    // Session Configuration
    session: {
      expiresIn: 60 * 60 * 24 * 7,
      updateAge: 60 * 60 * 24,
    },
  });
};