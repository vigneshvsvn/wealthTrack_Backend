const asyncHandler = require("../utils/asyncHandler");

const authService = require("../services/auth.service");

//Register a new user
const register = asyncHandler(async (req, res) => {
  const result = await authService.registerUser(req.body);

  res.status(201).json(result);
});

//Login a user
const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  const result = await authService.loginUser(email, password);

  res.status(200).json(result);
});

//Get user profile
const profile = asyncHandler(async (req, res) => {
  res.status(200).json({
    success: true,
    data: req.user,
  });
});
module.exports = {
  register,
  login,
  profile,
};
