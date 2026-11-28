import { Router } from "express";
import * as controller from "../controllers/auth.controller.js";
import validateBodyMiddleware from "../middlewares/validation.middleware.js";
import auth from "../middlewares/auth.middleware.js";
import { strictLimiter } from "../middlewares/expressRateLimiter.middleware.js";

const router = Router();

router.post("/login", validateBodyMiddleware(), controller.login);
router.put("/update-password", validateBodyMiddleware(), auth, controller.updatePassword);
router.post("/logout", auth, controller.logout);

export default router;
