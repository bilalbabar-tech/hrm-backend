import express from "express";
import * as controller from "../controllers/payroll.controller.js";
import auth from "../middlewares/auth.middleware.js";

const router = express.Router();

router.post("/calculate-tax", auth, controller.calculateTax);

export default router;