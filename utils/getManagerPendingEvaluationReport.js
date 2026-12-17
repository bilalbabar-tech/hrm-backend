
import mongoose from "mongoose";
import Employee from "../models/Employee.js";
import Evaluation from "../models/Evaluation.js";
import ErrorResponse from "./errorResponse.js";

// Parameters pass
// const data = await getManagerPendingEvaluationReport({
//     year: req.query.year,
//     quarter: req.query.quarter,
//     company: req.query.company,
//     station: req.query.station
// });

export const getManagerPendingEvaluationReport = async ({
    year,
    quarter,
    company,
    station
}) => {
    // Validate required parameters
    if (!year || !quarter) {
        throw new ErrorResponse(
            "Year and quarter are required.",
            400
        );
    }

    const selectedYear = Number(year);
    const selectedQuarter = Number(quarter);
    if (
        !Number.isInteger(selectedYear) ||
        !Number.isInteger(selectedQuarter) ||
        ![1, 2, 3, 4].includes(selectedQuarter)
    ) {
        throw new ErrorResponse(
            "Invalid year or quarter.",
            400
        );
    }

    // Validate optional company and station IDs
    if (
        (company && !mongoose.Types.ObjectId.isValid(company)) ||
        (station && !mongoose.Types.ObjectId.isValid(station))
    ) {
        throw new ErrorResponse(
            "Invalid company or station ID.",
            400
        );
    }

    // Employee filters
    const employeeFilter = {
        manager: { $ne: null },
        workingStatus: "permanent"
    };

    if (company) {
        employeeFilter.company = company;
    }

    if (station) {
        employeeFilter.station = station;
    }

    // Fetch permanent employees with assigned managers
    const employees = await Employee.find(employeeFilter)
        .select(
            "_id name email empPrefix manager company station department designation"
        )
        .populate({
            path: "manager",
            select: "_id name email designation"
        })
        .lean();

    // Group employees manager-wise
    const managerMap = new Map();

    for (const employee of employees) {
        if (!employee.manager) continue;

        const managerId = employee.manager._id.toString();

        if (!managerMap.has(managerId)) {
            managerMap.set(managerId, {
                managerId,
                managerName: employee.manager.name,
                managerEmail: employee.manager.email,
                managerDesignation: employee.manager.designation,
                employees: []
            });
        }

        managerMap.get(managerId).employees.push(employee);
    }

    // Collect employee IDs
    const employeeIds = employees.map(
        employee => employee._id
    );

    // Fetch submitted evaluations
    const evaluations = employeeIds.length > 0
        ? await Evaluation.find({
            employeeId: { $in: employeeIds },
            year: selectedYear,
            quarter: selectedQuarter,
            status: "submitted"
        })
            .select("employeeId evaluator status submittedAt")
            .lean()
        : [];

    // Create evaluation lookup
    const evaluationMap = new Map();

    for (const evaluation of evaluations) {
        const employeeId = evaluation.employeeId.toString();

        evaluationMap.set(employeeId, evaluation);
    }

    // Prepare manager-wise pending report
    const managers = [];

    for (const manager of managerMap.values()) {
        const pendingEmployees = [];

        for (const employee of manager.employees) {
            const evaluation = evaluationMap.get(
                employee._id.toString()
            );

            const isSubmittedByManager =
                evaluation &&
                evaluation.evaluator?.toString() === manager.managerId;

            if (!isSubmittedByManager) {
                pendingEmployees.push({
                    employeeId: employee._id,
                    employeeName: employee.name,
                    employeeEmail: employee.email,
                    employeePrefix: employee.empPrefix,
                    designation: employee.designation,
                    department: employee.department,
                    status: "pending"
                });
            }
        }

        // Skip managers who submitted all evaluations
        if (pendingEmployees.length === 0) {
            continue;
        }

        managers.push({
            managerId: manager.managerId,
            managerName: manager.managerName,
            managerEmail: manager.managerEmail,
            managerDesignation: manager.managerDesignation,
            pendingCount: pendingEmployees.length,
            pendingEmployees
        });
    }

    // Overall pending statistics
    const totalManagers = managers.length;

    const totalPending = managers.reduce(
        (total, manager) => total + manager.pendingCount,
        0
    );

    return {
        year: selectedYear,
        quarter: selectedQuarter,
        totalManagers,
        totalPending,
        managers
    };
};
