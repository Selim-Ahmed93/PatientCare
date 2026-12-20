import { Router } from "express";

import { authenticate } from "../middlewares/auth.middleware.js";

const createAuthRoutes = (auth) => {
  const router = Router();

  router.get("/me", authenticate(auth), (req, res) => {
    const { id, name, email, role, status } = req.auth.user;

    res.status(200).json({
      success: true,
      message: "Authenticated user retrieved successfully.",
      data: {
        id,
        name,
        email,
        role,
        status,
      },
    });
  });

  return router;
};

export default createAuthRoutes;