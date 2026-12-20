import { USER_ROLES } from "../constants/roles.js";

const VALID_ROLES = Object.values(USER_ROLES);

export const authorize = (...allowedRoles) => {
  const invalidRoles = allowedRoles.filter(
    (role) => !VALID_ROLES.includes(role)
  );

  if (invalidRoles.length > 0) {
    throw new Error(
      `Invalid authorization role: ${invalidRoles.join(", ")}`
    );
  }

  return (req, res, next) => {
    if (!req.auth?.user) {
      return res.status(401).json({
        success: false,
        message: "Authentication required.",
      });
    }

    if (!allowedRoles.includes(req.auth.user.role)) {
      return res.status(403).json({
        success: false,
        message: "You do not have permission to access this resource.",
      });
    }

    next();
  };
};