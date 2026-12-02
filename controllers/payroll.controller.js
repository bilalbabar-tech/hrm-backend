import asyncHandler from "../middlewares/asynchandler.middleware.js";
import * as payrollService from "../services/payroll.service.js";
import { Response } from "../utils/response.js";

export const calculateTax = asyncHandler(async (req, res, next) => {
  const result = await payrollService.calculateTax(req.body);
  Response(res, true, result);
}, false);