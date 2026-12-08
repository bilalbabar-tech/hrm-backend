
import nodemailer from "nodemailer";
import dotenv from "dotenv";
import path from "path";
import { emailConfig } from "../config/email.config.js";

import fs from "fs/promises";
import Handlebars from "handlebars";
import { fileURLToPath } from "url";

dotenv.config();

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: Number(process.env.SMTP_PORT),
  secure: false,
  requireTLS: true,
  auth: {
    user: process.env.EMAIL,
    pass: process.env.PASSWORD,
  },
});

// const transporter = nodemailer.createTransport(emailConfig);

export const sendEmail = async (email, subject, text) => {
  try {
    return await transporter.sendMail({
      from: `"Praetorian" <${process.env.EMAIL}>`,
      to: email,
      subject,
      text,
    });
  } catch (error) {
    console.error("Email sending failed:", error);
    throw error;
  }
};

export const registrationEmail = async (email, link) => {
  try {
    return await transporter.sendMail({
      from: `"Praetorian" <${process.env.EMAIL}>`,
      to: email,
      subject: "Registration Verification Email",
      html: `
        <div>
          <h1>Registration Verification</h1>
          <p>Click the link below to register yourself.</p>
          <a href="${link}">Complete Registration</a>
        </div>
      `,
    });
  } catch (error) {
    console.error("Registration email failed:", error);
    throw error;
  }
};

export const passwordResetEmail = async (email, link) => {
  try {
    return await transporter.sendMail({
      from: `"Praetorian" <${process.env.EMAIL}>`,
      to: email,
      subject: "Password Reset Email",
      html: `
        <div>
          <h1>Reset Password</h1>
          <p>Click the link below to reset your password.</p>
          <a href="${link}">Reset Password</a>
        </div>
      `,
    });
  } catch (error) {
    console.error("Password reset email failed:", error);
    throw error;
  }
};

// Dummy email function
const sendTestEmail = async (receiverEmail) => {
  try {
    const info = await transporter.sendMail({
      from: `"Praetorian Test" <${process.env.EMAIL}>`,
      to: receiverEmail,
      subject: "Praetorian SMTP Test Email",
      text: `
Hello,

This is a dummy test email from Praetorian.

Our company SMTP configuration is being tested.

Regards,
Praetorian Team
      `,
      html: `
        <div style="font-family: Arial, sans-serif;">
          <h2>Praetorian SMTP Test</h2>
          <p>Hello,</p>
          <p>This is a dummy test email from Praetorian.</p>
          <p>Our company SMTP configuration is being tested.</p>
          <br />
          <p>Regards,<br />Praetorian Team</p>
        </div>
      `,
    });

    console.log("Email sent successfully!");
    console.log("Message ID:", info.messageId);
    console.log("Recipient:", receiverEmail);

  } catch (error) {
    console.error("Email sending failed:", error);
  } finally {
    transporter.close();
  }
};

// const receiverEmail = 'hr@praetorian-pk.com'
// Custom Email Sent
const sendCustomEmail = async (receiverEmail) => {
  try {
    const info = await transporter.sendMail({
      from: `"Praetorian Notifications" <${process.env.EMAIL}>`,

      to: receiverEmail,

      cc: [
        "viviana.peter@praetorian-pk.com",
        "fahad.hussain@praetorian-pk.com",
      ],

      subject: "Employee Exit Interview Form - Praetorian",

      text: `
Dear Sahar,

As part of the employee exit process, please find attached the Employee Exit Interview Form.

Kindly complete all the required sections, including the exit interview questionnaire, employee comments, and handover-related questions.

Please ensure that all relevant information is provided and return the completed form to the HR department at your earliest convenience.

If you have any questions or need assistance completing the form, please feel free to contact HR.

Thank you for your time and contributions to Praetorian.

Best Regards,
HR Department
Praetorian
      `,

      html: `
        <div style="font-family: Arial, sans-serif; color: #333; line-height: 1.6; max-width: 650px;">
          <p>Dear Sahar,</p>

          <p>
            As part of the employee exit process, please find attached
            the <strong>Employee Exit Interview Form</strong>.
          </p>

          <p>
            Kindly complete all the required sections, including:
          </p>

          <ul>
            <li>Employee details and reason for leaving</li>
            <li>Exit interview questionnaire</li>
            <li>Employee comments and feedback</li>
            <li>Task and responsibility handover confirmation</li>
            <li>Transfer of necessary information, credentials, and files</li>
          </ul>

          <p>
            Please ensure that all relevant information is provided
            and return the completed form to the HR department
            at your earliest convenience.
          </p>

          <p>
            If you have any questions or need assistance completing
            the form, please feel free to contact HR.
          </p>

          <p>
            Thank you for your time and contributions to Praetorian.
          </p>


          <p>
            Best Regards,<br />
            <strong>HR Department</strong><br />
            <strong>Praetorian</strong><br />
            viviana.peter@praetorian-pk.com<br />
            0344-6727018<br />
          </p>

        </div>
      `,

      attachments: [
        {
          filename: "Employee Exit Interview Form.doc",
          path: path.join(process.cwd(), "uploads", "Exit Interview Form.doc"),
          contentType: "application/msword",
        },
      ],
    });

    console.log("Exit interview email sent successfully!");
    console.log("Message ID:", info.messageId);
    console.log("Recipient:", receiverEmail);

    return info;

  } catch (error) {
    console.error("Exit interview email sending failed:", error);
    throw error;
  }
};

// Change this to any recipient email
// const receiverEmail = "madan.lal@praetorian-pk.com";
const testSMTP = async () => {
  try {
    console.log("Checking SMTP connection...");

    await transporter.verify();

    console.log("SMTP Connection Successful!");
    console.log("Email server is ready to send emails.");

  } catch (error) {
    console.error("SMTP Connection Failed!");
    console.error("Error:", error.message);

    process.exitCode = 1;
  } finally {
    transporter.close();
  }
};

// sendTestEmail(receiverEmail);
// testSMTP();
// sendCustomEmail(receiverEmail)

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// console.log("__dirname", __dirname)
//   const templatePath = path.resolve(
//     __dirname,
//     "../templates/evaluation/managerSubmission.html"
//   );
//   console.log("templatePath", templatePath)

export const sendEvaluationSubmittedEmail = async ({
  employeeName,
  employeeEmail,
  managerName,
}) => {
  const templatePath = path.resolve(
    __dirname,
    "../templates/evaluation/managerSubmission.html"
  );

  const templateContent = await fs.readFile(templatePath, "utf-8");

  const template = Handlebars.compile(templateContent);

  const html = template({
    employeeName,
    managerName,
    evaluationUrl: `https://hrm.praetorian-pk.com/employee/my-evaluation`,
  });

  const cc = [
    process.env.EVALUATION_CC_1,
    process.env.EVALUATION_CC_2,
  ].filter(Boolean);

  return transporter.sendMail({
    from: {
      name: "HR Department",
      address: process.env.EMAIL,
    },
    to: employeeEmail,
    cc,
    subject: "Manager Evaluation Submitted - Complete Your Self-Evaluation",
    html,
  });
};

export const sendEvaluationFinalApprovalEmail = async ({
  employeeName,
  employeeEmail,
  managerName,
}) => {
  const templatePath = path.resolve(
    __dirname,
    "../templates/evaluation/finalApproval.html"
  );

  const templateContent = await fs.readFile(templatePath, "utf-8");

  const template = Handlebars.compile(templateContent);

  const html = template({
    employeeName,
    employeeEmail,
    managerName,
    evaluationUrl: `https://hrm.praetorian-pk.com/hr/performance-evaluation`,
  });

  const cc = [
    process.env.EVALUATION_CC_2,
  ].filter(Boolean);

  return transporter.sendMail({
    from: {
      name: "HR Department",
      address: process.env.EMAIL,
    },
    to: process.env.HR_EMAIL,
    cc,
    subject: "Evaluation Completed - Final Approval Required",
    html,
  });
};

export const sendEvaluationApprovedEmail = async ({
  employeeName,
  employeeEmail,
}) => {
  const templatePath = path.resolve(
    __dirname,
    "../templates/evaluation/finalApproved.html"
  );

  const templateContent = await fs.readFile(templatePath, "utf-8");

  const template = Handlebars.compile(templateContent);

  const html = template({
    employeeName,
    evaluationUrl: `https://hrm.praetorian-pk.com/employee/my-evaluation`,
  });

  const cc = [
    process.env.EVALUATION_CC_1,
    process.env.EVALUATION_CC_2,
  ].filter(Boolean);

  return transporter.sendMail({
    from: {
      name: "HR Department",
      address: process.env.EMAIL,
    },
    to: employeeEmail,
    cc,
    subject: "Your Performance Evaluation Has Been Approved",
    html,
  });
};

export default transporter;
