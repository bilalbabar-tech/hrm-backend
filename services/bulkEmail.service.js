
import Employee from "../models/employee.model.js";
import BulkEmailBatch from "../models/BulkEmailBatch.js";
import { sendEmployeeLoginEmail } from "../utils/emailClient.js";

const isValidEmail = (email) => {
  const emailRegex =
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  return emailRegex.test(email);
};

const normalizeStatus = (value) => {
  return String(value || "").trim().toLowerCase();
};

const checkEmployeeEligibility = (employee) => {
  // Explicit inactive/disabled employee flags
  // if (
  //   employee.isActive === false ||
  //   employee.emailEnabled === false ||
  //   employee.isEmailEnabled === false
  // ) {
  //   return "Employee or email account is disabled.";
  // }

  // const emailStatus = normalizeStatus(employee.emailStatus);

  // if (["disabled", "inactive", "blocked"].includes(emailStatus)) {
  //   return "Employee email account is disabled.";
  // }

  // Employee status check
  const employeeStatus = normalizeStatus(employee.status);

  if (
    ["inactive", "disabled", "terminated", "resigned", "left"].includes(
      employeeStatus
    )
  ) {
    return `Employee is not active. Current status: ${employee.status}`;
  }

  // Working status check
  const workingStatus = normalizeStatus(employee.workingStatus);

  if (
    [
      "inactive",
      "terminated",
      "resigned",
      "left",
      "not working",
      "not-working",
      "disabled",
    ].includes(workingStatus)
  ) {
    return `Employee is not currently working. Current status: ${employee.workingStatus}`;
  }

  return null;
};

export const sendLoginEmailsToAllEmployees = async () => {
  let batch = null;

  const summary = {
    totalEmployees: 0,
    eligibleEmployees: 0,
    sentCount: 0,
    failedCount: 0,
    skippedCount: 0,
    systemErrors: [],
  };

  try {
    // STEP 1: Create bulk operation record
    batch = await BulkEmailBatch.create({
      operation: "Employee Login Emails",
      status: "processing",
      startedAt: new Date(),
    });

    // STEP 2: Fetch employees
    const employees = await Employee.find({})
      .select(
        "_id name email status workingStatus"
      )
      .lean();

    summary.totalEmployees = employees.length;

    await BulkEmailBatch.updateOne(
      { _id: batch._id },
      { $set: { totalEmployees: employees.length } }
    );

    if (!employees.length) {
      await BulkEmailBatch.updateOne(
        { _id: batch._id },
        {
          $set: {
            status: "completed",
            completedAt: new Date(),
          },
        }
      );

      return {
        success: true,
        message: "No employees found.",
        batchId: batch._id,
        ...summary,
      };
    }

    // STEP 3: Track duplicate email addresses
    const processedEmails = new Set();

    // STEP 4: Save each employee result separately
    const recordResult = async (result) => {
      try {
        await BulkEmailBatch.updateOne(
          { _id: batch._id },
          {
            $push: {
              results: result,
            },
            $inc: {
              [`${result.status}Count`]: 1,
            },
          }
        );
      } catch (error) {
        const message =
          `Could not save result for ${result.email || result.employeeId}: ${error.message}`;

        summary.systemErrors.push(message);

        console.error("Email result logging failed:", message);
      }
    };

    // STEP 5: Process employees one by one
    for (const employee of employees) {
      const employeeName = employee.name || "Unknown Employee";

      const email = String(employee.email || "")
        .trim()
        .toLowerCase();

      try {
        // Check employee eligibility
        const eligibilityError =
          checkEmployeeEligibility(employee);

        if (eligibilityError) {
          summary.skippedCount++;

          await recordResult({
            employeeId: employee._id,
            employeeName,
            email,
            status: "skipped",
            reason: eligibilityError,
          });

          continue;
        }

        // Check missing email
        if (!email) {
          summary.failedCount++;

          await recordResult({
            employeeId: employee._id,
            employeeName,
            email: "",
            status: "failed",
            reason: "Employee email address is missing.",
          });

          continue;
        }

        // Check email format
        if (!isValidEmail(email)) {
          summary.failedCount++;

          await recordResult({
            employeeId: employee._id,
            employeeName,
            email,
            status: "failed",
            reason: "Invalid email address format.",
          });

          continue;
        }

        // Check duplicate email
        if (processedEmails.has(email)) {
          summary.skippedCount++;

          await recordResult({
            employeeId: employee._id,
            employeeName,
            email,
            status: "skipped",
            reason: "Duplicate email address. Already processed.",
          });

          continue;
        }

        processedEmails.add(email);
        summary.eligibleEmployees++;

        // STEP 6: Send email
        try {
          const info = await sendEmployeeLoginEmail(email);

          // Check SMTP rejected recipient
          if (info.rejected?.length > 0) {
            throw new Error(
              "SMTP server rejected this recipient."
            );
          }

          if (
            Array.isArray(info.accepted) &&
            info.accepted.length === 0
          ) {
            throw new Error(
              "SMTP server did not accept this recipient."
            );
          }

          summary.sentCount++;

          await recordResult({
            employeeId: employee._id,
            employeeName,
            email,
            status: "sent",
            messageId: info.messageId || null,
          });

          console.log(`Email accepted: ${email}`);

        } catch (emailError) {
          summary.failedCount++;

          console.error(
            `Email failed for ${email}:`,
            emailError.message
          );

          await recordResult({
            employeeId: employee._id,
            employeeName,
            email,
            status: "failed",
            reason: emailError.message,
          });
        }

      } catch (employeeError) {
        // Any unexpected employee-level error
        summary.failedCount++;

        console.error(
          `Employee processing failed: ${employee._id}`,
          employeeError
        );

        await recordResult({
          employeeId: employee._id,
          employeeName,
          email,
          status: "failed",
          reason: employeeError.message || "Unexpected employee processing error.",
        });
      }
    }

    // STEP 7: Complete batch operation
    const finalStatus =
      summary.failedCount > 0 || summary.systemErrors.length > 0
        ? "completed_with_errors"
        : "completed";

    await BulkEmailBatch.updateOne(
      { _id: batch._id },
      {
        $set: {
          status: finalStatus,
          totalEmployees: summary.totalEmployees,
          eligibleEmployees: summary.eligibleEmployees,
          sentCount: summary.sentCount,
          failedCount: summary.failedCount,
          skippedCount: summary.skippedCount,
          systemErrors: summary.systemErrors,
          completedAt: new Date(),
        },
      }
    );

    console.log("========== BULK EMAIL SUMMARY ==========");
    console.log(summary);

    return {
      success: true,
      message: "Bulk email operation completed.",
      batchId: batch._id,
      status: finalStatus,
      ...summary,
    };

  } catch (error) {
    console.error("Bulk email operation failed:", error);

    // Try to save operation-level failure
    if (batch?._id) {
      try {
        await BulkEmailBatch.updateOne(
          { _id: batch._id },
          {
            $set: {
              status: "failed",
              completedAt: new Date(),
            },
            $push: {
              systemErrors: error.message,
            },
          }
        );
      } catch (loggingError) {
        console.error(
          "Could not update bulk email batch:",
          loggingError.message
        );
      }
    }

    throw error;
  }
};
