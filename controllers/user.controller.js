import asyncHandler from "../middlewares/asynchandler.middleware.js";
import * as userService from "../services/user.service.js";
import { Response } from "../utils/response.js";

export const updatePassword = asyncHandler(async (req, res, next) => {
  const session = req.session
  const result = await userService.updatePassword(req.userID, req.body, session);
  Response(res, true, result);
}, true);

export const fetchProfile = asyncHandler(async (req, res, next) => {
  const result = await userService.fetchMyProfile(req.userID);
  Response(res, true, result);
});
