import express from "express";
import { registerUser, loginUser, getMyDetails } from "../controllers/userController.js";
import { isAuthenticatedUser } from "../middleware/authMiddleware.js"; // Middleware ko import karein!

const router = express.Router();

router.post("/register", registerUser);
router.post("/login", loginUser);

// Naya protected route define karein!
// 1. isAuthenticatedUser middleware pehle chlega.
// 2. Agar token valid hua, toh getMyDetails controller chlega.
router.get("/me", isAuthenticatedUser, getMyDetails); 

export default router;