import { Router } from "express";
import { getMe, loginUser, registerUser, verifyEmail } from "../controllers/auth.controllers.js";
import { loginValidation, registerValidation } from "../validators/auth.validators.js";
import { authenticateToken } from "../middleware/auth.middleware.js";

const authRouter = Router()

authRouter.post("/register", registerValidation, registerUser);

authRouter.get("/verify-email", verifyEmail);

authRouter.post("/login", loginValidation, loginUser);

authRouter.get("/get-me", authenticateToken, getMe);

export default authRouter;