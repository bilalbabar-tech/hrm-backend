Ek separate Designation ya JobPosition collection banao jisme:
{
  title: "Software Engineer",
  department: departmentId,
  jobDescription: {
    summary: "...",
    responsibilities: ["..."],
    skills: ["..."]
  }
}

Employee may refrence rakho
designation: {
  type: mongoose.Schema.Types.ObjectId,
  ref: "Designation",
  required: true,
}

Salary schema
const salaryHistorySchema = new mongoose.Schema(
  {
    effectiveDate: {
      type: Date,
      required: true,
    },
    previousSalary: {
      type: Number,
      required: true,
      min: 0,
    },
    newSalary: {
      type: Number,
      required: true,
      min: 0,
    },
    reason: {
      type: String,
      trim: true,
      required: true,
    },
    remarks: {
      type: String,
      trim: true,
    },
    updatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
  },
  { timestamps: true }
);
Phir Employee schema mein:
salaryHistory: {
  type: [salaryHistorySchema],
  default: [],
}

Allowances
const allowanceSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    amount: {
      type: Number,
      required: true,
      min: 0,
    },
    type: {
      type: String,
      enum: ["fixed", "percentage"],
      default: "fixed",
    },
    effectiveDate: {
      type: Date,
      required: true,
    },
    endDate: {
      type: Date,
      default: null,
    },
    status: {
      type: String,
      enum: ["active", "inactive"],
      default: "active",
    },
    remarks: {
      type: String,
      trim: true,
    },
  },
  { timestamps: true }
);
employe schme amya 
allowances: {
  type: [allowanceSchema],
  default: [],
}

const promotionSchema = new mongoose.Schema(
  {
    effectiveDate: {
      type: Date,
      required: true,
    },
    previousDesignation: {
      type: String,
      required: true,
    },
    newDesignation: {
      type: String,
      required: true,
    },
    previousDepartment: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Department",
    },
    newDepartment: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Department",
    },
    previousSalary: {
      type: Number,
      min: 0,
    },
    newSalary: {
      type: Number,
      min: 0,
    },
    reason: {
      type: String,
      trim: true,
    },
    remarks: {
      type: String,
      trim: true,
    },
    approvedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
  },
  { timestamps: true }
);
promotions: {
  type: [promotionSchema],
  default: [],
}
Promotion ke waqt:
- Employee ki current designation update hogi.
- Salary change hui ho toh current salary update hogi.
- Salary history mein bhi entry hogi.
- Promotion history mein complete record save hoga.
Is tarah employee ka complete career progression maintain rahega.

import mongoose from "mongoose";

const employeeDocumentSchema = new mongoose.Schema(
  {
    employee: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Employee",
      required: true,
      index: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
    },
    category: {
      type: String,
      enum: [
        "appointment_letter",
        "employment_contract",
        "cnic",
        "educational_certificate",
        "experience_letter",
        "salary_slip",
        "resignation_letter",
        "other",
      ],
      default: "other",
    },
    fileUrl: {
      type: String,
      required: true,
    },
    fileName: {
      type: String,
      required: true,
    },
    fileType: {
      type: String,
    },
    fileSize: {
      type: Number,
    },
    expiryDate: {
      type: Date,
      default: null,
    },
    uploadedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
  },
  { timestamps: true }
);

const EmployeeDocument = mongoose.model(
  "EmployeeDocument",
  employeeDocumentSchema
);

export default EmployeeDocument;

Final emloyee schema 
// Job description snapshot (optional)
jobDescriptionSnapshot: {
  summary: {
    type: String,
    trim: true,
  },
  responsibilities: {
    type: [String],
    default: [],
  },
  skills: {
    type: [String],
    default: [],
  },
},

// Salary history
salaryHistory: {
  type: [salaryHistorySchema],
  default: [],
},

// Employee allowances
allowances: {
  type: [allowanceSchema],
  default: [],
},

// Promotion history
promotions: {
  type: [promotionSchema],
  default: [],
},
