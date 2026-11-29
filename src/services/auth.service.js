const bcrypt = require("bcryptjs");
const { randomUUID } = require("node:crypto");

const User = require("../models/User.model");
const AppError = require("../utils/AppError");
const { generateToken } = require("../utils/jwt.util");

const registerUser = async (userData) => {
  const { firstName, lastName, email, password } = userData;

  // Normalize email
  const normalizedEmail = email.trim().toLowerCase();

  // Check existing email
  const existingUser = await User.findOne({
    email: normalizedEmail,
  });

  if (existingUser) {
    throw new AppError("Email already registered", 409);
  }

  // Hash password
  const hashedPassword = await bcrypt.hash(password, 10);

  // Create user
  let newUser;

  try {
    newUser = await User.create({
      userCode: `USR-${randomUUID()}`,
      firstName: firstName.trim(),
      lastName: lastName.trim(),
      email: normalizedEmail,
      password: hashedPassword,
    });
  } catch (error) {
    if (error.code === 11000) {
      const conflict = new Error("Email or user code already registered");
      conflict.statusCode = 409;
      throw conflict;
    }

    throw error;
  }

  return {
    success: true,
    message: "User registered successfully",
    data: {
      id: newUser._id,
      userCode: newUser.userCode,
      email: newUser.email,
    },
  };
};

const loginUser = async (email, password) => {
  const user = await User.findOne({
    email: email.trim().toLowerCase(),
  });

  if (!user) {
    const error = new Error("Invalid email or password");
    error.statusCode = 401;
    throw error;
  }

  if (user.status !== "ACTIVE") {
    const error = new Error("Invalid email or password");
    error.statusCode = 401;
    throw error;
  }

  const isPasswordMatch = await bcrypt.compare(password, user.password);

  if (!isPasswordMatch) {
    const error = new Error("Invalid email or password");

    error.statusCode = 401;

    throw error;
  }

  const token = generateToken({
    id: user._id,

    role: user.role,

    email: user.email,
  });

  return {
    success: true,

    message: "Login successful",

    data: {
      token,

      user: {
        id: user._id,

        userCode: user.userCode,

        firstName: user.firstName,

        lastName: user.lastName,

        email: user.email,

        role: user.role,
      },
    },
  };
};

module.exports = {
  registerUser,
  loginUser,
};
