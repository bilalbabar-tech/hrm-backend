import { Router } from "express";
import * as controller from "../controllers/employee.controller.js";
import validateBodyMiddleware from "../middlewares/validation.middleware.js";
import { strictLimiter } from "../middlewares/expressRateLimiter.middleware.js";
import auth from "../middlewares/auth.middleware.js";
import { uploadMedia } from "../middlewares/multer.middleware.js";
import { cloudinaryUpload } from "../middlewares/cloudinary.middleware.js";

const router = Router();

// Employee
router.post("/", strictLimiter, validateBodyMiddleware(['manager']), controller.addEmployee);
router.get("/", controller.getEmployees);
router.get("/fetch-employee-with-role-permissions", controller.getEmployeeWithRolePerm);

// Own(Id) Manager Fetch This Own Particular Data
router.get("/fetch-employee-by-managers/:employeeId", controller.getEmployeeByManager);

// JDs
router.post("/job-descp", auth, controller.jobDescription)
router.put("/job-descp", controller.updateJobDescription)

// Salaries
router.post("/salary", auth, controller.salary)

// Evaluation
router.post("/add-evaluation", auth, controller.addEvaluation)
router.get("/all-evaluation", auth, controller.allEvaluation)
router.get("/my-evaluation/:employeeId", auth, controller.myEvaluation)
router.put("/my-evaluation-update", auth, controller.myEvaluationUpdate)
router.put("/final-evaluation", auth, controller.finalEvaluationUpdate)

// Employee Details
router.post("/:empId", controller.getEmployeeDetail)

// Update Employee
router.put("/update-employee/:employeeId", controller.updateEmployee)
router.put("/upload-documents/:employeeId",
    auth,
    uploadMedia({
        maxFileSizeMB: 15,
        maxFiles: 10,
        fields: [
            {
                name: "gallery",
                maxCount: 10,
                types: ["image", "document"],
            },
        ],
    }), 
    cloudinaryUpload({
        folder: "HRM/EmployeeDocuments",
    }), 
    controller.uploadDocuments
);
router.put(
    "/profile-photo/:employeeId",
    auth,
    uploadMedia({
        maxFileSizeMB: 5,
        maxFiles: 1,
        fields: [
            {
                name: "profilePhoto",
                maxCount: 1,
                types: ["image"],
            },
        ],
    }),
    cloudinaryUpload({
        folder: "HRM/EmployeeProfiles",
    }),
    controller.updateProfilePhoto
);
router.put("/add-allowances/:employeeId", auth, controller.addAllowances);
router.patch("/:employeeId/allowances/:allowanceId", auth, controller.editAllowance);

export default router;


// router.post(
//     "/:id/documents",
//     uploadMedia({
//         maxFileSizeMB: 15,
//         maxFiles: 10,
//         fields: [
//             {
//                 name: "files",
//                 maxCount: 10,
//                 types: ["image", "document"],
//             },
//         ],
//     }),
//     cloudinaryUpload({
//         folder: "HRM/EmployeeDocuments",
//     }),
//     uploadEmployeeDocuments
// );

// router.post(
//     "/",
//     uploadMedia({
//         maxFileSizeMB: 5,
//         maxFiles: 5,
//         fields: [
//             {
//                 name: "profileImage",
//                 maxCount: 1,
//                 types: ["image"],
//             },
//             {
//                 name: "gallery",
//                 maxCount: 4,
//                 types: ["image"],
//             },
//         ],
//     }),
//     cloudinaryUpload({
//         folder: "HRM/Employees",
//     }),
//     createEmployee
// );