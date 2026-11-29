const asyncHandler = require("../utils/asyncHandler");
const userService = require("../services/user.service");

const getAllUsers = asyncHandler(async (req, res) => {
  const result = await userService.getAllUsers();

  res.status(200).json(result);
});

const getUserById = asyncHandler(async (req, res) => {
  const result = await userService.getUserById(req.params.id, req.user);

  res.status(200).json(result);
});

const updateUser = asyncHandler(async (req, res) => {
  const result = await userService.updateUser(
    req.params.id,
    req.body,
    req.user,
  );

  res.status(200).json(result);
});

const deleteUser = asyncHandler(async (req, res) => {
  const result = await userService.deleteUser(req.params.id, req.user);

  res.status(200).json(result);
});

module.exports = {
  getAllUsers,
  getUserById,
  updateUser,
  deleteUser,
};
