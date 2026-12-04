import { connect } from "mongoose";
import asyncHandler from "../middlewares/asynchandler.middleware.js";
import * as employeeService from "../services/employee.service.js";
import { Response } from "../utils/response.js";

export const addEmployee = asyncHandler(async (req, res, next) => {
  const session = req.session;
  const result = await employeeService.add(req.body, session);
  Response(res, true, result);
}, false);

export const updateEmployee = asyncHandler(async (req, res, next) => {
  const session = req.session;
  const { employeeId } = req.params;
  const result = await employeeService.update(employeeId, req.body.formDataToSubmit, session);
  Response(res, true, result);
}, false);

export const getEmployees = asyncHandler(async (req, res, next) => {
  const session = req.session;
  const result = await employeeService.get(req.query, session);
  Response(res, true, result);
}, false);

export const getEmployeeWithRolePerm = asyncHandler(async (req, res, next) => {
  const session = req.session;
  const result = await employeeService.getEmpWithRolePermissions(req.query, session);
  Response(res, true, result);
}, false);

export const getEmployeeByManager = asyncHandler(async (req, res, next) => {
  const { employeeId } = req.params
  const result = await employeeService.getEmployeeByManager(employeeId);
  Response(res, true, result);
}, false);

export const getEmployeeDetail = asyncHandler(async (req, res, next) => {
  const { empId } = req.params;
  const { fields, populate } = req.body;

  const result = await employeeService.getEmployeeDetail(empId, fields, populate);
  Response(res, true, result);
}, false);

export const jobDescription = asyncHandler(async (req, res, next) => {
  const result = await employeeService.jobDescription(req.body, req.userID);
  Response(res, true, result);
}, false);

export const updateJobDescription = asyncHandler(async (req, res, next) => {
  const result = await employeeService.updateJobDescription(req.body, req.userID);
  Response(res, true, result);
}, false);

export const salary = asyncHandler(async (req, res, next) => {
  const result = await employeeService.salary(req.body, req.employeeId);
  Response(res, true, result);
}, false);

export const addEvaluation = asyncHandler(async (req, res, next) => {
  const session = req.session;
  const result = await employeeService.addEvaluation(req.body, req.employeeId, session);
  Response(res, true, result);
}, false);

export const myEvaluation = asyncHandler(async (req, res, next) => {
  const session = req.session;
  const { employeeId } = req.params;
  const { year, quarter } = req.query;
  const result = await employeeService.myEvaluation(employeeId, year, quarter, session);
  Response(res, true, result);
}, false);

export const allEvaluation = asyncHandler(async (req, res, next) => {
  const { year, quarter, company, station } = req.query;
  const result = await employeeService.allEvaluation(year, quarter, company, station);
  Response(res, true, result);
}, false);

export const myEvaluationUpdate = asyncHandler(async (req, res, next) => {
  const session = req.session;
  const result = await employeeService.myEvaluationUpdate(req.body, session);
  Response(res, true, result);
}, false);

export const finalEvaluationUpdate = asyncHandler(async (req, res, next) => {
  const session = req.session;
  const result = await employeeService.finalEvaluationUpdate(req.body, req.employeeId, session);
  Response(res, true, result);
}, false);

export const uploadDocuments = asyncHandler(async (req, res, next) => {
  const session = req.session;
  const result = await employeeService.uploadDocuments(
    req.params.employeeId,
    req.body,
    req.media,
    req.employeeId
  );
  Response(res, true, result);
}, false);

export const updateProfilePhoto = asyncHandler(async (req, res, next) => {
  const result = await employeeService.updateProfilePhoto(
    req.params.employeeId,
    req.media,
    req.employeeId
  );
  Response(res, true, result);
}, false);

export const addAllowances = asyncHandler(async (req, res, next) => {
  const session = req.session;
  const { employeeId } = req.params
  const result = await employeeService.addAllowances(employeeId, req.body, req.employeeId);
  Response(res, true, result);
}, false);

export const editAllowance = asyncHandler(async (req, res, next) => {
  const session = req.session;
  const { employeeId, allowanceId } = req.params;
  const result = await employeeService.editAllowance(employeeId, allowanceId, req.body, req.employeeId);
  Response(res, true, result);
}, false);