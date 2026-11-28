import mongoose from "mongoose";

const leaveTypeSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      unique: true, // e.g. "Casual", "Sick", "Annual"
    },
    defaultDaysPerYear: {
      type: Number,
      required: true,
      min: 0,
    },
  },
  { timestamps: true }
);

const LeaveType = mongoose.model("LeaveType", leaveTypeSchema);
export default LeaveType;
