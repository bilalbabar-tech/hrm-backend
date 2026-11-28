import bcrypt from "bcryptjs";
import User from "../models/user.model.js";
import ErrorResponse from "../utils/errorResponse.js";
import { generateToken } from "../utils/generateToken.js";
import crypto from "crypto";
import { decrypt, encrypt } from "../utils/encryption.js";
import BlackList from "../models/blacklist.model.js";

export const register = async (data, session) => {
  const { email, password } = data;
  const exists = await User.findOne({ email });
  if (exists) {
    throw new ErrorResponse("Email already in use.", 409);
  }

  const passwordHash = await bcrypt.hash(password, 10);
  const verifyToken = crypto.randomBytes(20).toString("hex");
  const verifyTokenExpiry = Date.now() + 10 * 60 * 1000;
  const body = {
    ...data,
    password: passwordHash
  };

  const user = await User.create([body], { session })
  const token = generateToken(user[0]);

  // const encryptedEmail = encrypt(user[0].email, "xyz");
  // const verifyUrl = `http://localhost:3000/verify-otp?token=${verifyToken}&e=${encryptedEmail}`;

  return {
    user: { id: user[0]._id, name: user[0].name, email: user[0].email },
    token,
  };
};

export const verifyEmail = async (data, session) => {
  const { encryptedEmail, token } = data;

  const decryptedEmail = await decrypt(encryptedEmail, "xyz");
  const user = await User.findOne({
    email: decryptedEmail,
    "verify.verifyToken": token,
    "verify.verifyTokenExpiry": { $gt: Date.now() },
  });

  if (!user) {
    throw new ErrorResponse("Invalid or expired link. Please try again !", 400);
  }

  user.isVerified = true;
  user.verify = undefined;
  await user.save({ session });

  return {
    message: "Email successfully verified. Please login to continue !",
  };
};

export const login = async ({ email, password, role }) => {
  const user = await User.findOne({ email }).select('passwordHash email role employeeId').populate('role', 'name').lean();
  if (!user) {
    throw new ErrorResponse("Invalid credentials.", 401);
  }

  if (role == "hr") {
    console.log("role", role !== user?.role?.name)
    if ("HR" !== user?.role?.name) {
      throw new ErrorResponse("Invalid login attempt. You have not rights to acess this HR portal.", 401);
    }
  }

  const ok = await bcrypt.compare(password, user.passwordHash);
  if (!ok) {
    throw new ErrorResponse("Invalid credentials.", 401);
  }

  const token = generateToken(user);
  return {
    user: { id: user._id, email: user.email, role: user.role },
    token,
  };
};

export const updatePassword = async (data, userId) => {
  const { newPassword, currentPassword, confirmPassword } = data;

  if (newPassword !== confirmPassword) {
    throw new ErrorResponse("New password and confirm password do not match.", 400);
  }

  const user = await User.findById(userId).select('passwordHash');

  const isPasswordMatch = await bcrypt.compare(
    currentPassword,
    user.passwordHash
  );

  if (!isPasswordMatch) {
    throw new ErrorResponse("Current password is incorrect.", 400);
  }
  const hashedPassword = await bcrypt.hash(newPassword, 10);
  user.passwordHash = hashedPassword;
  await user.save();
  return {
    message: "Your password has been changed successfully."
  }
};

export const logout = async (token) => {
  await BlackList.create({ token });
  return {
    message: "Logout successfully."
  };
};
