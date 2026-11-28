import { Router } from "express";
import * as controller from "../controllers/station.controller.js";
import validateBodyMiddleware from "../middlewares/validation.middleware.js";
import { strictLimiter } from "../middlewares/expressRateLimiter.middleware.js";

const router = Router();

router.post("/", strictLimiter, validateBodyMiddleware(), controller.addStation);
router.get("/", strictLimiter, validateBodyMiddleware(), controller.getStation);
router.get("/:companyId", validateBodyMiddleware(), controller.getStationByCompanyId);

export default router;
