
import mongoose from "mongoose";
import BulkEmailBatch from "../models/BulkEmailBatch.js";
import {
  sendLoginEmailsToAllEmployees,
} from "../services/bulkEmail.service.js";

// Start bulk email operation
export const sendAllEmployeeLoginEmails = async (req, res) => {
  try {
    const result = await sendLoginEmailsToAllEmployees();

    return res.status(200).json({
      success: true,
      message: result.message,
      data: result,
    });

  } catch (error) {
    console.error("Bulk email controller error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to complete bulk email operation.",
      error: error.message,
    });
  }
};

// Get all bulk email operations
export const getBulkEmailHistory = async (req, res) => {
  try {
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(
      100,
      Math.max(1, Number(req.query.limit) || 10)
    );

    const skip = (page - 1) * limit;

    const [batches, total] = await Promise.all([
      BulkEmailBatch.find()
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .select("-results"),

      BulkEmailBatch.countDocuments(),
    ]);

    return res.status(200).json({
      success: true,
      data: batches,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    });

  } catch (error) {
    console.error("Bulk email history error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch bulk email history.",
    });
  }
};

// Get one operation with all employee results
export const getBulkEmailBatchDetails = async (req, res) => {
  try {
    const { batchId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(batchId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid batch ID.",
      });
    }

    const batch = await BulkEmailBatch.findById(batchId).lean();

    if (!batch) {
      return res.status(404).json({
        success: false,
        message: "Email batch not found.",
      });
    }

    return res.status(200).json({
      success: true,
      data: batch,
    });

  } catch (error) {
    console.error("Bulk email batch details error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch email batch details.",
    });
  }
};
