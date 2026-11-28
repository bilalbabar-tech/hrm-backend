import mongoose from "mongoose";

const leaveBalanceSchema = new mongoose.Schema(
  {
    employee: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Employee',
      required: true,
    },
    leaveType: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'LeaveType',
      required: true,
    },
    year: {
      type: Number,
      required: true,
    },
    totalDays: {
      type: Number,
      required: true,
      min: 0,
    },
    usedDays: {
      type: Number,
      default: 0,
      min: 0,
    },
  },
  { timestamps: true }
);

// remainingDays is derived, not stored — avoids it going out of sync with totalDays/usedDays
leaveBalanceSchema.virtual('remainingDays').get(function () {
  return this.totalDays - this.usedDays;
});
leaveBalanceSchema.set('toJSON', { virtuals: true });

// One balance record per employee, per leave type, per year
leaveBalanceSchema.index({ employee: 1, leaveType: 1, year: 1 }, { unique: true });

const LeaveBalance = mongoose.model("LeaveBalance", leaveBalanceSchema);
export default LeaveBalance;
