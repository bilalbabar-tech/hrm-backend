import { Router } from "express";
import authRoutes from "./auth.route.js";
import companyRoutes from "./company.route.js";
import departmentRoutes from "./department.route.js";
import stationRoutes from "./station.route.js";
import employeeRoutes from "./employee.route.js";
import userRoutes from "./user.route.js";
import roleRoutes from "./role.route.js";
import userPermissionRoutes from "./userPermission.routes.js";
import payrollRoutes from "./payroll.routes.js";
import emailRoutes from "./email.routes.js";

const router = Router();

router.use("/auth", authRoutes);
router.use("/company", companyRoutes);
router.use("/department", departmentRoutes);
router.use("/station", stationRoutes);
router.use("/employee", employeeRoutes);
router.use("/user", userRoutes);
router.use("/role", roleRoutes);
router.use("/user-permissions", userPermissionRoutes);
router.use("/payroll", payrollRoutes);
// router.use("/v1/email", emailRoutes);

export default router;
