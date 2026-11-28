import { Router } from "express";
import auth from "../middlewares/auth.middleware.js";
import * as controller from "../controllers/user.controller.js";
// import { userLimiter } from "../middlewares/expressRateLimiter.middleware.js";

const router = Router();

router.put("/update-password", auth, controller.updatePassword);
// router.put("/update-password", auth, userLimiter, controller.updatePassword);
router.get("/fetch-profile", 
    auth, 
    (req, res, next) => {res.set("Cache-Control", "no-store"); next();}, 
    controller.fetchProfile
);

export default router;
