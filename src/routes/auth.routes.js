import { Router } from "express";
import { registerUser } from "../controllers/auth.controllers.js";
import { registerValidation } from "../validators/auth.validators.js";

const authRouter = Router()

authRouter.post("/register", registerValidation, registerUser);

export default authRouter;