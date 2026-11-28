import { sendEvaluationApprovedEmail, sendEvaluationFinalApprovalEmail, sendEvaluationSubmittedEmail } from "../../utils/emailClient.js";

export const sendEvaluationEmailInBackground = (emailData) => {
    setImmediate(async () => {
        try {
            await sendEvaluationSubmittedEmail(emailData);

            console.log(
                `Evaluation notification sent to: ${emailData.employeeEmail}`
            );

        } catch (error) {
            console.error(
                "Background evaluation email failed:",
                error.message
            );
        }
    });
};

export const sendFinalApprovalEmailInBackground = (emailData) => {
    setImmediate(async () => {
        try {
            await sendEvaluationFinalApprovalEmail(emailData);

            console.log(
                `Final approval notification sent to HR for: ${emailData.employeeName}`
            );

        } catch (error) {
            console.error(
                "Background final approval email failed:",
                error.message
            );
        }
    });
};

// HR final approves → Employee
export const sendEvaluationApprovedEmailInBackground = (emailData) => {
    setImmediate(async () => {
        try {
            await sendEvaluationApprovedEmail(emailData);

            console.log(
                `Evaluation approval email sent to: ${emailData.employeeEmail}`
            );

        } catch (error) {
            console.error(
                "Background evaluation approval email failed:",
                error.message
            );
        }
    });
};