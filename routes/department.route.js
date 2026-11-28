import { Router } from "express";
import * as controller from "../controllers/department.controller.js";
import validateBodyMiddleware from "../middlewares/validation.middleware.js";
import { strictLimiter } from "../middlewares/expressRateLimiter.middleware.js";

const router = Router();

router.post("/", strictLimiter, validateBodyMiddleware(), controller.addDepartment);
router.get("/", strictLimiter, validateBodyMiddleware(), controller.getDepartment);
router.get("/:stationId", validateBodyMiddleware(), controller.getDepartmentByStation);

export default router;
