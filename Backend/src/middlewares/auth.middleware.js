import { fromNodeHeaders } from "better-auth/node";

import { ACCOUNT_STATUS } from "../constants/roles.js";

export const authenticate = (auth) => {
  return async (req, res, next) => {
    try {
      const session = await auth.api.getSession({
        headers: fromNodeHeaders(req.headers),
      });

      if (!session?.user || !session?.session) {
        return res.status(401).json({
          success: false,
          message: "Authentication required. Please log in.",
        });
      }

      const user = session.user;

      if (user.status !== ACCOUNT_STATUS.ACTIVE) {
        return res.status(403).json({
          success: false,
          message: "Your account is inactive or suspended.",
        });
      }

      req.auth = {
        user,
        session: session.session,
      };

      next();
    } catch (error) {
      next(error);
    }
  };
};