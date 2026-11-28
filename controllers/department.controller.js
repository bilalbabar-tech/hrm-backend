import asyncHandler from "../middlewares/asynchandler.middleware.js";
import * as departmentService from "../services/department.service.js";
import { Response } from "../utils/response.js";

export const addDepartment = asyncHandler(async (req, res, next) => {
  const session = req.session;
  const result = await departmentService.add(req.body, session);
  Response(res, true, result);
}, false);

export const getDepartment = asyncHandler(async (req, res) => {
  const result = await departmentService.getDepartment();
  Response(res, true, result);
});

export const getDepartmentByStation = asyncHandler(async (req, res) => {
  const { stationId } = req.params
  const result = await departmentService.getDepartmentByStation(stationId);
  Response(res, true, result);
});


