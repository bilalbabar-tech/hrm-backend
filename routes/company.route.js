import { Router } from "express";
import * as controller from "../controllers/company.controller.js";
import validateBodyMiddleware from "../middlewares/validation.middleware.js";
import { strictLimiter } from "../middlewares/expressRateLimiter.middleware.js";

const router = Router();

router.post("/", strictLimiter, validateBodyMiddleware(), controller.addCompany);
router.get("/", validateBodyMiddleware(), controller.getCompanies);

export default router;
