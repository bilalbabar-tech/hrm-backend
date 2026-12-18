import Employee from "../models/employee.model.js"
import User from "../models/user.model.js"
import Company from "../models/company.model.js"
import ErrorResponse from "../utils/errorResponse.js";
import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import paginate from "../utils/paginate.js";
import Evaluation from "../models/evaluation.model.js";
import { calculateIncrementedSalary, generateEmployeeCode, getQuarterEffectiveDate } from "../utils/helper.js";
import { deleteFromCloudinary } from "./cloudinary.service.js";
import { sendEvaluationApprovedEmailInBackground, sendEvaluationEmailInBackground, sendFinalApprovalEmailInBackground } from "./email/email.background.js";

// Helper: prepare JD data
const prepareJobDescription = (body) => ({
  summary: body.summary,
  responsibilities: body.responsibilities,
  effectiveDate: body.effectiveDate || new Date(),
  updatedBy: body.updatedBy,
});

export const add = async (data, session) => {
  const [company, employeeFind] = await Promise.all([
    Company.findById(data.company),
    Employee.findOne({
      $or: [
        { cnic: data.cnic },
        { email: data.email }
      ]
    })
  ]);

  if (employeeFind) {
    throw new ErrorResponse("Employee already exists. Please check the CNIC or email address.", 419);
  }
  if (!company) {
    throw new ErrorResponse("This company doesn't exist.", 404);
  }

  if (data.manager == '') {
    data.manager = null;
  }

  data.empPrefix = generateEmployeeCode(company.code, data.cnic.slice(-4))

  const passwordHash = await bcrypt.hash(data.cnic, 10);

  const employee = new Employee(data);
  await employee.save({ session });

  const user = new User({
    employeeId: employee._id,
    // prefixId: employee.prefixId,
    email: data.email,
    passwordHash,
    role: data.role,
  });
  await user.save({ session });

  return {
    user,
    employee
  }
};

export const update = async (employeeId, data, session = false) => {
  const employeeFind = await Employee.findById(employeeId);
  if (!employeeFind) {
    throw new ErrorResponse("This employee doesn't exist.", 404);
  }
  // WLZ4HM?c@Ydq@w

  // if employeeFind.role.toString() !== data.role.toString()

  if (data.manager === '') {
    data.manager = null;
  }

  employeeFind.set(data);
  await employeeFind.save();

  await User.findOneAndUpdate(
    { employeeId: employeeFind._id },
    { $set: { role: data.role } },
    { new: true, runValidators: true }
  );

  console.log("employeeFind", employeeFind)

  return employeeFind;
};

export const get = async (data, session) => {
  const {
    sortByCompany,
    sortByStation,
    sortByDepartment,
    page,
    limit,
  } = data;

  const filter = {};

  if (sortByCompany) {
    if (!mongoose.isValidObjectId(sortByCompany)) {
      throw new Error("Invalid company ID");
    }

    filter.company = sortByCompany;
  }

  if (sortByStation) {
    if (!mongoose.isValidObjectId(sortByStation)) {
      throw new Error("Invalid station ID");
    }

    filter.station = sortByStation;
  }

  if (sortByDepartment) {
    if (!mongoose.isValidObjectId(sortByDepartment)) {
      throw new Error("Invalid department ID");
    }

    filter.department = sortByDepartment;
  }

  const result = await paginate({
    model: Employee,
    query: filter,
    sort: { createdAt: -1 },
    populate: [
      { path: "company" },
      { path: "station" },
      { path: "department" },
      { path: "manager" },
    ],
    reqQuery: { page, limit },
  });

  return result;
};

export const getEmpWithRolePermissions = async (data, session) => {
  const {
    page,
    limit,
  } = data;

  const result = await paginate({
    model: Employee,
    query: filter,
    sort: { createdAt: -1 },
    populate: [
      { path: "department" },
      { path: "manager" },
    ],
    reqQuery: { page, limit },
  });

  return result;
};

export const getEmployeeByManager = async (employeeId) => {
  if (!employeeId) {
    throw new ErrorResponse("Employee ID is required.", 400);
  }

  const result = await Employee.find({
    manager: employeeId,
    workingStatus: { $in: ["permanent", "contract"] }
  })
    .populate("department")
    .populate("manager")
    .select("empPrefix name designation status profilePhotoUrl")
    .lean();

  const employeeIds = result.map((emp) => emp._id);

  const evaluations = await Evaluation.find({
    employeeId: { $in: employeeIds },
    evaluator: employeeId,
  })
    .select("employeeId")
    .lean();

  const evaluatedEmployeeIds = new Set(
    evaluations.map((evaluation) => evaluation.employeeId.toString())
  );

  const employees = result.map((emp) => ({
    ...emp,
    isEvaluated: evaluatedEmployeeIds.has(emp._id.toString()),
  }));

  return employees;
};

export const getEmployeeDetail = async (empId, fields = [], populate = {}) => {
  if (!mongoose.Types.ObjectId.isValid(empId)) {
    throw new ErrorResponse("Invalid employee ID", 400);
  }
  if (!empId) {
    throw new ErrorResponse("Employee ID is required.", 400);
  }

  // Employee schema allowed fields
  const allowedFields = [
    "empPrefix",
    "name",
    "email",
    "phone",
    "emergencyPhone",
    "fatherName",
    "permanentAddress",
    "temporaryAddress",
    "cnic",
    "dob",
    "cnicIssueDate",
    "cnicExpiryDate",
    "gender",
    "maritalStatus",
    "role",
    "salary",
    "salaryHistory",
    "company",
    "station",
    "department",
    "designation",
    "manager",
    "joiningDate",
    "workingStatus",
    "status",
    "profilePhotoUrl",
    "jobDescription",
    "documents",
    "createdAt",
    "updatedAt",
    "allowances"
  ];

  // Allowed populate fields
  const allowedPopulate = {
    role: ["name", "permissions"],
    company: ["name", "logo"],
    station: ["name", "address"],
    department: ["name"],
    manager: ["name", "email", "designation"]
  };

  // Validate fields
  if (!Array.isArray(fields)) {
    throw new ErrorResponse("Fields must be an array.", 400);
  }

  const invalidFields = fields.filter(
    field => !allowedFields.includes(field)
  );

  if (invalidFields.length) {
    throw new ErrorResponse(`Invalid employee fields: ${invalidFields.join(", ")}`, 400);
  }

  // Build employee query
  let query = Employee.findById(empId);

  if (fields.length) {
    query = query.select(fields.join(" "));
  }

  // Dynamic populate
  if (typeof populate !== "object" || populate === null || Array.isArray(populate)) {
    throw new ErrorResponse("Populate must be an object.", 400);
  }

  for (const [path, requestedFields] of Object.entries(populate)) {

    if (!allowedPopulate[path]) {
      throw new ErrorResponse(`Invalid populate path: ${path}`, 400);
    }

    if (!Array.isArray(requestedFields)) {
      throw new ErrorResponse(
        `Populate fields for ${path} must be an array.`,
        400
      );
    }

    const invalidPopulateFields = requestedFields.filter(
      field => !allowedPopulate[path].includes(field)
    );

    if (invalidPopulateFields.length) {
      throw new ErrorResponse(
        `Invalid ${path} fields: ${invalidPopulateFields.join(", ")}`,
        400
      );
    }

    query = query.populate({
      path,
      select: requestedFields.join(" ")
    });
  }

  const employee = await query;
  if (!employee) {
    throw new ErrorResponse("This employee id doesn't exist.", 404);
  }

  return employee;
};

export const jobDescription = async (data, session = false) => {
  const employeeId = data.employeeId

  const employee = await Employee.findById(employeeId);
  if (!employee) {
    throw new ErrorResponse("Employee not found.", 404);
  }
  if (employee?.jobDescription?.summary) {
    throw new ErrorResponse("Job description already exists. Please update it instead.", 404);
  }

  employee.jobDescription = prepareJobDescription(data);

  await employee.save();
  return {
    success: true,
    message: "Job description created successfully",
  }
};

export const updateJobDescription = async (data, session = false) => {
  const employeeId = data.employeeId;

  const employee = await Employee.findById(employeeId);
  if (!employee) {
    throw new ErrorResponse("Employee not found.", 404);
  }
  if (!employee.jobDescription) {
    throw new ErrorResponse("Job description not found. Please create one first.", 404);
  }

  // Save current JD into history before updating
  employee.jobDescriptionHistory.push(
    employee.jobDescription.toObject()
  );

  // Replace current JD with updated data
  employee.jobDescription = prepareJobDescription(data);

  await employee.save();

  return {
    message: "Job description updated successfully",
    data: {
      jobDescription: employee.jobDescription,
      history: employee.jobDescriptionHistory,
    },
  }
};

export const salary = async (data, updatedById, session = false) => {
  const employeeId = data.employeeId;

  const employee = await Employee.findById(employeeId).select('salaryHistory');

  if (!employee) {
    throw new ErrorResponse("Employee not found.", 404);
  }

  const effectiveDate = new Date(data.date);

  if (isNaN(effectiveDate.getTime())) {
    throw new ErrorResponse("Invalid effective date.", 400);
  }

  // Check if salary history already exists for this month and year
  const isDuplicate = employee.salaryHistory.some((record) => {
    const existingDate = new Date(record.effectiveDate);

    return (
      existingDate.getUTCMonth() === effectiveDate.getUTCMonth() &&
      existingDate.getUTCFullYear() === effectiveDate.getUTCFullYear()
    );
  });

  if (isDuplicate) {
    throw new ErrorResponse(
      "Salary record for this month already exists.",
      409
    );
  }

  employee.salaryHistory.push({
    effectiveDate,
    previousSalary: data.previousSalary,
    newSalary: data.newSalary,
    reason: data.reason,
    remarks: data.remarks,
    updatedBy: updatedById,
  });
  // employee.salary = data.newSalary;

  await employee.save();

  return {
    success: true,
    message: "Salary added successfully.",
  };
};

export const addEvaluation = async (data, eveluatorId, session = false) => {
  const employeeId = data.employeeId;

  const [employee, evaluator] = await Promise.all([
    Employee.findById(employeeId).select('email salaryHistory manager company station'),
    Employee.findById(eveluatorId).select('name')
  ]);

  if (!employee) {
    throw new ErrorResponse("Employee not found.", 404);
  }

  if (!evaluator) {
    throw new ErrorResponse("Your email or ID is not registered on our portal.", 404);
  }

  if (employee?.manager.toString() !== data.evaluator) {
    throw new ErrorResponse("You can't evaluate to another team member.", 400);
  }

  const addData = {
    ...data,
    company: employee.company,
    station: employee.station
  }

  const evaluation = new Evaluation(addData);
  await evaluation.save();

  // Schedule email in background (no await)
  sendEvaluationEmailInBackground({
    employeeName: employee.name || addData.employeeName,
    employeeEmail: employee.email,
    managerName: evaluator.name,
  });

  return {
    message: `${addData.employeeName}'s evaluation form has been successfully submitted.`,
    evaluation
  }
};

export const myEvaluation = async (employeeId, year, quarter, session = false) => {
  const employee = await Employee.findById(employeeId).select('_id');
  if (!employee) {
    throw new ErrorResponse("Employee not found.", 404);
  }

  const evaluation = await Evaluation.find({ employeeId, year, quarter })
    .select('_id employeeResponse year quarter status submittedAt')
    .populate('department', 'name')
    .populate('evaluator', 'name')
    .populate('employeeId', 'name salary');

  return evaluation;
};

export const allEvaluation = async (year, quarter, company, station) => {
  const filter = {
    year,
    quarter,
  };

  if (company) filter.company = company;
  if (station) filter.station = station;

  const evaluation = await Evaluation.find(filter)
    // .select('_id employeeResponse year quarter status submittedAt')
    .populate('department')
    .populate('evaluator')
    .populate('employeeId')
    .populate('approval.approvedBy', 'name');

  return evaluation;
};

export const myEvaluationUpdate = async (data, session = false) => {
  const evaluation = await Evaluation.findByIdAndUpdate(
    data.evaluationid,
    {
      $set: {
        "employeeResponse.remarks": true,
        "employeeResponse.leadershipGuidance": data.comments.leadershipGuidance,
        "employeeResponse.communicationTransparency": data.comments.communicationTransparency,
        "employeeResponse.fairnessProfessionalism": data.comments.fairnessProfessionalism,
        "employeeResponse.supportProblemSolving": data.comments.supportProblemSolving,
        "employeeResponse.performanceDevelopment": data.comments.performanceDevelopment,
        "employeeResponse.jobPerformance": data.comments.jobPerformance,
        "employeeResponse.kpiAchievement": data.comments.kpiAchievement,
        "employeeResponse.accountabilityOwnership": data.comments.accountabilityOwnership,
        "employeeResponse.teamworkProfessionalism": data.comments.teamworkProfessionalism,
        "employeeResponse.personalDevelopment": data.comments.personalDevelopment,
        "employeeResponse.respondedAt": new Date(),
      },
    },
    {
      new: true,
      runValidators: true,
      ...(session && { session }),
    }
  )
    .populate("employeeId", "name email")
    .populate("evaluator", "name");

  if (!evaluation) {
    throw new ErrorResponse("Evaluation not found.", 404);
  }

  sendFinalApprovalEmailInBackground({
    employeeName: evaluation.employeeId.name,
    employeeEmail: evaluation.employeeId.email,
    managerName: evaluation.evaluator.name,
  });

  return evaluation;
};

export const finalEvaluationUpdate = async (data, approvedBy, session = false) => {
  const approvedPercentage = data.status === "rejected" ? 0 : data.approvePercentage
  // console.log(calculateIncrementedSalary(10500, 2.69))
  // return

  const evaluation = await Evaluation.findByIdAndUpdate(
    data.evaluationid,
    {
      $set: {
        "approval.status": data.status,
        "approval.approvedBy": approvedBy,
        "approval.remarks": data.remarks,
        "approval.approvedAt": new Date(),
        "salaryIncrement.approvePercentage": approvedPercentage,
      },
    },
    {
      new: true,
      runValidators: true,
      ...(session && { session }),
    }
  ).populate("employeeId", "salary name email");

  if (!evaluation) {
    throw new ErrorResponse("Evaluation not found.", 404);
  }

  if (approvedPercentage > 0) {
    const salaryCalculator = calculateIncrementedSalary(evaluation.employeeId.salary, approvedPercentage);
    const effectiveDate = getQuarterEffectiveDate(evaluation.quarter, evaluation.year);
    await Employee.findByIdAndUpdate(
      evaluation.employeeId._id,
      {
        $push: {
          salaryHistory: {
            effectiveDate: effectiveDate,
            previousSalary: salaryCalculator.previousSalary,
            newSalary: salaryCalculator.updatedSalary,
            remarks: data.remarks,
            updatedBy: approvedBy,
          }
        }
      },
      {
        new: true,
        runValidators: true,
        ...(session && { session }),
      }
    )
  }

  // Send approval notification in background
  sendEvaluationApprovedEmailInBackground({
    employeeName: evaluation.employeeId.name,
    employeeEmail: evaluation.employeeId.email,
  });
  return evaluation;
};

export const uploadDocuments = async (employeeId, body, media, userId) => {
  const { title, category, description } = body;
  const files = media || [];

  if (!files.length) {
    throw new ErrorResponse("Please upload at least one file", 400);
  }

  const employee = await Employee.findByIdAndUpdate(
    employeeId,
    {
      $push: {
        documents: {
          title,
          category,
          description,
          files,
          uploadedBy: userId,
        },
      },
    },
    {
      new: true,
      runValidators: true,
    }
  );

  if (!employee) {
    throw new ErrorResponse("Employee not found", 404);
  }

  return {
    message: "Employee documents uploaded successfully",
    documents: employee.documents,
  };
};

export const updateProfilePhoto = async (employeeId, media, userId) => {
  const files = media || [];
  if (!files.length) {
    throw new ErrorResponse("Please upload a profile photo", 400);
  }

  const employee = await Employee.findById(employeeId);
  if (!employee) {
    await Promise.allSettled(
      files.map((file) =>
        deleteFromCloudinary(file.publicId, file.resourceType)
      )
    );
    throw new ErrorResponse("Employee not found", 404);
  }

  const newProfilePhoto = files[0];
  const previousProfilePhoto = employee.profilePhotoUrl;

  // try {
  employee.profilePhotoUrl = newProfilePhoto;
  await employee.save();
  // } catch (error) {
  //   await deleteFromCloudinary(
  //     newProfilePhoto.publicId,
  //     newProfilePhoto.resourceType
  //   );
  //   throw error;
  // }

  // Delete previous profile photo after successful database update
  if (previousProfilePhoto?.publicId) {
    await deleteFromCloudinary(
      previousProfilePhoto.publicId,
      previousProfilePhoto.resourceType
    ).catch((error) => {
      console.error("Previous profile photo cleanup failed:", error);
    });

  }

  return {
    message: "Profile photo updated successfully",
    profilePhotoUrl: employee.profilePhotoUrl,
  };
};

export const addAllowances = async (employeeId, data, updatedBy) => {
  const { type } = data;

  const allowedTypes = ["car", "mobile", "petrol"];

  if (!allowedTypes.includes(type?.toLowerCase())) {
    throw new ErrorResponse("Invalid allowance type", 400);
  }

  const employee = await Employee.findById(employeeId).select("allowances");

  if (!employee) {
    throw new ErrorResponse("Employee not found", 404);
  }

  // Check if same allowance type already has an active record
  const existingActiveAllowance = employee.allowances.some(
    (allowance) =>
      allowance.type?.toLowerCase() === type.toLowerCase() &&
      allowance.status?.toLowerCase() === "active"
  );

  if (existingActiveAllowance) {
    throw new ErrorResponse(
      `An active ${type} allowance already exists. Please deactivate the previous allowance first.`,
      400
    );
  }

  // Prepare allowance payload
  let allowancePayload = {
    type: type.toLowerCase(),
    effectiveDate: data.effectiveDate,
    status: data.status
  };

  if (type.toLowerCase() === "car") {
    allowancePayload = {
      ...allowancePayload,
      carName: data.carName,
      model: data.model,
      registrationNo: data.registrationNo,
      km: data.km
    };
  }

  else if (type.toLowerCase() === "mobile") {
    allowancePayload = {
      ...allowancePayload,
      amount: data.amount
    };
  }

  else if (type.toLowerCase() === "petrol") {
    allowancePayload = {
      ...allowancePayload,
      amount: data.amount,
      litre: data.litre
    };
  }

  // Push new allowance
  employee.allowances.push(allowancePayload);

  await employee.save();

  return {
    message: "Employee allowance added successfully",
    allowances: employee.allowances
  };
};

export const editAllowance = async (employeeId, allowanceId, data, updatedBy) => {
  const employee = await Employee.findById(employeeId).select("allowances");

  if (!employee) {
    throw new ErrorResponse("Employee not found", 404);
  }

  // Find individual allowance
  const allowance = employee.allowances.id(allowanceId);
  if (!allowance) {
    throw new ErrorResponse("Allowance not found", 404);
  }

  const type = allowance.type?.toLowerCase();

  // Allowed fields according to allowance type
  const allowedFields = {
    car: [
      "carName",
      "model",
      "registrationNo",
      "effectiveDate",
      "endDate",
      "km",
      "status"
    ],
    mobile: [
      "amount",
      "effectiveDate",
      "endDate",
      "status"
    ],
    petrol: [
      "amount",
      "litre",
      "effectiveDate",
      "endDate",
      "status"
    ]
  };

  if (!allowedFields[type]) {
    throw new ErrorResponse("Invalid allowance type", 400);
  }

  // Validate status if provided
  if (data.status !== undefined) {
    const newStatus = data.status.toLowerCase();

    if (!["active", "inactive"].includes(newStatus)) {
      throw new ErrorResponse("Invalid allowance status", 400);
    }

    // Check other active allowances of the same type
    if (newStatus === "active") {
      const existingActiveAllowance = employee.allowances.some(
        (item) =>
          item._id.toString() !== allowanceId &&
          item.type?.toLowerCase() === type &&
          item.status?.toLowerCase() === "active"
      );

      if (existingActiveAllowance) {
        throw new ErrorResponse(
          `Another active ${type} allowance already exists. Deactivate it first.`,
          400
        );
      }
    }
  }

  // Update only allowed fields
  allowedFields[type].forEach((field) => {
    if (data[field] !== undefined) {
      allowance[field] =
        field === "status" ? data[field].toLowerCase() : data[field];
    }
  });

  await employee.save();

  return {
    message: "Employee allowance updated successfully",
    allowance,
    allowances: employee.allowances
  };
};