const bcrypt = require("bcryptjs");

const ROLES = require("../constants/roles");
const User = require("../models/User.model");
const AppError = require("../utils/AppError");

const getAllUsers = async () => {
  const users = await User.find().select("-password").sort({ createdAt: -1 });

  return {
    success: true,
    data: users,
  };
};

const getUserById = async (userId, requester) => {
  if (requester.role !== ROLES.ADMIN && requester.id !== userId) {
    throw new AppError("You can only access your own account", 403);
  }

  const user = await User.findById(userId).select("-password");

  if (!user) {
    throw new AppError("User not found", 404);
  }

  return {
    success: true,
    data: user,
  };
};

const updateUser = async (userId, userData, requester) => {
  const isAdmin = requester.role === ROLES.ADMIN;
  const user = await User.findById(userId);

  if (!user) {
    throw new AppError("User not found", 404);
  }

  if (!isAdmin && requester.id !== userId) {
    throw new AppError("You can only update your own account", 403);
  }

  if (!isAdmin && (userData.role !== undefined || userData.status !== undefined)) {
    throw new AppError("Only administrators can change role or status", 403);
  }

  if (userData.email !== undefined) {
    const normalizedEmail = userData.email.trim().toLowerCase();
    const existingUser = await User.findOne({
      email: normalizedEmail,
      _id: { $ne: user._id },
    });

    if (existingUser) {
      throw new AppError("Email already registered", 409);
    }

    user.email = normalizedEmail;
  }

  for (const field of ["firstName", "lastName"]) {
    if (userData[field] !== undefined) {
      user[field] = userData[field].trim();
    }
  }

  if (userData.currency !== undefined) {
    user.currency = userData.currency.trim().toUpperCase();
  }

  if (userData.password !== undefined) {
    user.password = await bcrypt.hash(userData.password, 10);
  }

  if (isAdmin && userData.role !== undefined) {
    user.role = userData.role;
  }

  if (isAdmin && userData.status !== undefined) {
    user.status = userData.status;
  }

  try {
    await user.save();
  } catch (error) {
    if (error.code === 11000) {
      throw new AppError("Email already registered", 409);
    }

    throw error;
  }

  const updatedUser = user.toObject();
  delete updatedUser.password;

  return {
    success: true,
    message: "User updated successfully",
    data: updatedUser,
  };
};

const deleteUser = async (userId, requester) => {
  if (requester.role !== ROLES.ADMIN && requester.id !== userId) {
    throw new AppError("You can only deactivate your own account", 403);
  }

  const user = await User.findById(userId);

  if (!user) {
    throw new AppError("User not found", 404);
  }

  user.status = "INACTIVE";
  await user.save();

  return {
    success: true,
    message: "User account deactivated successfully",
  };
};

module.exports = {
  getAllUsers,
  getUserById,
  updateUser,
  deleteUser,
};
