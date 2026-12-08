
import express from "express";

import {
  sendAllEmployeeLoginEmails,
  getBulkEmailHistory,
  getBulkEmailBatchDetails,
} from "../controllers/bulkEmail.controller.js";

// import { protect, authorize } from "../middlewares/auth.middleware.js";

const router = express.Router();

// Start bulk employee login email operation
router.post(
  "/send-employee-login-emails",
//   protect,
//   authorize("admin"),
  sendAllEmployeeLoginEmails
);

// Get all bulk email operations
router.get(
  "/employee-login-email-history",
//   protect,
//   authorize("admin"),
  getBulkEmailHistory
);

// Get specific batch details and employee-wise results
router.get(
  "/employee-login-email-history/:batchId",
//   protect,
//   authorize("admin"),
  getBulkEmailBatchDetails
);

export default router;
