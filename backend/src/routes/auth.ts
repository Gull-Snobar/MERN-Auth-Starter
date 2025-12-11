import { Router } from "express";
// IMPORTANT: Make sure this path matches exactly where your controller file is.
// If your file is named 'auth.controllers.ts', this is correct.
import { register, login, refreshToken, logout } from "../controllers/authControllers";

const router = Router();

// Route: POST /api/auth/register
router.post("/register", register);

// Route: POST /api/auth/login
router.post("/login", login);

// Route: POST /api/auth/refresh-token
// This is called automatically by the frontend to get a new access token
router.post("/refresh-token", refreshToken);

// Route: POST /api/auth/logout
router.post("/logout", logout);

export default router;