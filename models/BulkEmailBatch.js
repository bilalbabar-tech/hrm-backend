
import mongoose from "mongoose";

const emailResultSchema = new mongoose.Schema(
  {
    employeeId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Employee",
      default: null,
    },

    employeeName: {
      type: String,
      default: "",
    },

    email: {
      type: String,
      default: "",
    },

    status: {
      type: String,
      enum: ["sent", "failed", "skipped"],
      required: true,
    },

    messageId: {
      type: String,
      default: null,
    },

    reason: {
      type: String,
      default: null,
    },

    processedAt: {
      type: Date,
      default: Date.now,
    },
  },
  { _id: true }
);

const bulkEmailBatchSchema = new mongoose.Schema(
  {
    operation: {
      type: String,
      default: "Employee Login Emails",
    },

    status: {
      type: String,
      enum: ["processing", "completed", "completed_with_errors", "failed"],
      default: "processing",
    },

    totalEmployees: {
      type: Number,
      default: 0,
    },

    eligibleEmployees: {
      type: Number,
      default: 0,
    },

    sentCount: {
      type: Number,
      default: 0,
    },

    failedCount: {
      type: Number,
      default: 0,
    },

    skippedCount: {
      type: Number,
      default: 0,
    },

    results: [emailResultSchema],

    startedAt: {
      type: Date,
      default: Date.now,
    },

    completedAt: {
      type: Date,
      default: null,
    },

    systemErrors: {
      type: [String],
      default: [],
    },
  },
  { timestamps: true }
);

const BulkEmailBatch = mongoose.model(
  "BulkEmailBatch",
  bulkEmailBatchSchema
);

export default BulkEmailBatch;
