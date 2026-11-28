import permissionService from "../services/permission.service.js";

// Usage: requirePermission("employees", "edit")
// req.user._id aana chahiye — matlab ye middleware auth-middleware ke BAAD lagana hai
function requirePermission(module, action = "view") {
  return async (req, res, next) => {
    try {
      if (!req.userID) {
        return res.status(401).json({
          success: false,
          message: "Authentication required.",
        });
      }

      const permissions = await permissionService.getUserPermissions(req.userID);
      const allowedActions = permissions.get(module);
      console.log("allowedActions", allowedActions, permissions)

      const hasAccess = allowedActions?.has(action);
      console.log("hasAccess", hasAccess)

      if (!hasAccess) {
        return res.status(403).json({
          success: false,
          message: "You are not authorized to perform this action.",
        });
      }

      next();
    } catch (error) {
      return res.status(error.statusCode || 500).json({
        success: false,
        message: error.message || "Permission check fail ho gaya.",
      });
    }
  };
}

export default requirePermission;