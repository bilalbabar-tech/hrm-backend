import asyncHandler from "../middlewares/asynchandler.middleware.js";
import * as stationService from "../services/station.service.js";
import { Response } from "../utils/response.js";

export const addStation = asyncHandler(async (req, res, next) => {
  const session = req.session;
  const result = await stationService.add(req.body, session);
  Response(res, true, result);
}, false);

export const getStation = asyncHandler(async (req, res) => {
  const result = await stationService.getStation();
  Response(res, true, result);
});

export const getStationByCompanyId = asyncHandler(async (req, res) => {
  const { companyId } = req.params
  const result = await stationService.getStationByCompanyId(companyId);
  Response(res, true, result);
});


