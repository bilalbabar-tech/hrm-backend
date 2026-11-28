import asyncHandler from "../middlewares/asynchandler.middleware.js";
import * as companyService from "../services/company.service.js";
import { Response } from "../utils/response.js";

export const addCompany = asyncHandler(async (req, res, next) => {
  const session = req.session;
  const result = await companyService.add(req.body, session);
  Response(res, true, result);
}, false);

export const getCompanies = asyncHandler(async (req, res) => {
  const result = await companyService.getCompanies();
  Response(res, true, result);
});


