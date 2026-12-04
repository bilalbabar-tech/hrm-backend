
import mongoose from "mongoose";

const { Schema, model } = mongoose;

// Individual rating
const ratingSchema = new Schema(
    {
        factor: {
            type: String,
            required: true,
            trim: true,
        },
        rating: {
            type: Number,
            required: true,
            min: 1,
            max: 5,
        },
        comments: {
            type: String,
            trim: true,
            default: "",
        },
    },
    { _id: false }
);

// Employee response
const employeeResponseSchema = new Schema(
    {
        remarks: {
            type: Boolean,
            default: false,
        },
        leadershipGuidance: {
            type: String,
        },
        communicationTransparency: {
            type: String,
        },
        fairnessProfessionalism: {
            type: String,
        },
        supportProblemSolving: {
            type: String,
        },
        performanceDevelopment: {
            type: String,
        },
        jobPerformance: {
            type: String,
        },
        kpiAchievement: {
            type: String,
        },
        accountabilityOwnership: {
            type: String,
        },
        teamworkProfessionalism: {
            type: String,
        },
        personalDevelopment: {
            type: String,
        },
        respondedAt: {
            type: Date,
            default: null,
        },
    },
    { _id: false }
);

// Salary Increment Suggestion response
const salaryIncResponseSchema = new Schema(
    {
        recommended: {
            type: Boolean,
            default: false,
        },
        percentage: {
            type: Number,
            // required: true,
            min: 1,
            max: 30,
        },
        approvePercentage: {
            type: Number,
            min: 0,
            max: 30,
        },
        remarks: {
            type: String,
            trim: true,
            default: "",
        },
    },
    { _id: false }
);

// HR / CEO approval
const approvalSchema = new Schema(
    {
        status: {
            type: String,
            enum: ["pending", "approved", "rejected"],
            default: "pending",
        },
        approvedBy: {
            type: Schema.Types.ObjectId,
            ref: "Employee",
            default: null,
        },
        remarks: {
            type: String,
            trim: true,
            default: "",
        },
        approvedAt: {
            type: Date,
            default: null,
        },
    },
    { _id: false }
);

const evaluationSchema = new Schema(
    {
        employeeId: {
            type: Schema.Types.ObjectId,
            ref: "Employee",
            required: true,
        },
        evaluator: {
            type: Schema.Types.ObjectId,
            ref: "Employee",
            required: true,
        },
        company: {
            type: Schema.Types.ObjectId,
            ref: "Company",
            required: true,
        },
        station: {
            type: Schema.Types.ObjectId,
            ref: "Station",
            required: true,
        },
        department: {
            type: Schema.Types.ObjectId,
            ref: "Department",
            required: true,
        },
        year: {
            type: Number,
            required: true,
        },
        quarter: {
            type: Number,
            required: true,
            enum: [1, 2, 3, 4],
        },
        // Manager's performance ratings
        ratings: {
            type: [ratingSchema],
            default: [],
        },
        overallRating: {
            type: Number,
            min: 1,
            max: 5,
            default: null,
        },
        overallAssessment: {
            type: String,
            trim: true,
            default: "",
        },
        evaluatorComments: {
            type: String,
            trim: true,
            default: "",
        },
        finalNotes: {
            type: String,
            trim: true,
            default: "",
        },
        // Employee's response
        employeeResponse: {
            type: employeeResponseSchema,
            default: () => ({}),
        },
        salaryIncrement: {
            type: salaryIncResponseSchema,
            default: () => ({}),
        },
        // HR / CEO final approval
        approval: {
            type: approvalSchema,
            default: () => ({}),
        },
        // Manager evaluation status
        status: {
            type: String,
            enum: ["submitted"]
        },
        submittedAt: {
            type: Date,
            default: null,
        },
    },
    {
        timestamps: true,
    }
);

// One evaluation per employee per year
evaluationSchema.index(
    { employeeId: 1, year: 1, quarter: 1 },
    { unique: true }
);

// Useful for filtering evaluations
evaluationSchema.index({ evaluator: 1, year: 1 });
evaluationSchema.index({ department: 1, year: 1 });
evaluationSchema.index({ "approval.status": 1 });

const Evaluation = model("Evaluation", evaluationSchema);

export default Evaluation;

// backend pr khud kr skty ho rating
// const total = ratings.reduce(
//     (sum, item) => sum + item.rating,
//     0
// );

// const overallRating = ratings.length
//     ? Number((total / ratings.length).toFixed(2))
//     : null;