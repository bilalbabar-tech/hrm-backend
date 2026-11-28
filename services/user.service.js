import User from "../models/user.model.js";
import ErrorResponse from "../utils/errorResponse.js";
import bcrypt from "bcryptjs";
import permissionService from "./permission.service.js";
import "../models/role.model.js"; // ensure "Role" schema is registered for populate("role")

export const updatePassword = async (userId, data, session = null) => {
    const { currentPassword, newPassword } = data;

    let userInfo = await User.findById(userId).select("+password");
    if (!userInfo) {
        throw new ErrorResponse("User not found", 404);
    }

    const isMatch = await bcrypt.compare(currentPassword, userInfo.password);
    if (!isMatch) {
        throw new ErrorResponse("Invalid credentials", 401);
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(newPassword, salt);

    userInfo.password = hashedPassword;
    await userInfo.save({ session });

    return {
        message: "Password updated successfully"
    };
};

export const fetchMyProfile = async (userId) => {
    const user = await User.findById(userId).populate("role employeeId additionalPermissions").select("-password");
    if (!user) {
        throw new ErrorResponse("User not found", 404);
    }

    const permissionsMap = await permissionService.getUserPermissions(user);


    const permissions = permissionService.permissionsMapToObject(permissionsMap);

    return {
        user,
        permissions
    };
};