const asyncHandler = require("../utils/asyncHandler");

const categoryService = require("../services/category.service");

const createCategory = asyncHandler(async (req, res) => {
  const result = await categoryService.createCategory(req.body);

  res.status(201).json(result);
});

const getAllCategories = asyncHandler(async (req, res) => {
  const result = await categoryService.getAllCategories();

  res.status(200).json(result);
});

const getCategoryManagementList = asyncHandler(async (req, res) => {
  const result = await categoryService.getAllCategories(true);

  res.status(200).json(result);
});

const getCategoryById = asyncHandler(async (req, res) => {
  const result = await categoryService.getCategoryById(req.params.id);

  res.status(200).json(result);
});

const updateCategory = asyncHandler(async (req, res) => {
  const result = await categoryService.updateCategory(req.params.id, req.body);

  res.status(200).json(result);
});

const deleteCategory = asyncHandler(async (req, res) => {
  const result = await categoryService.deleteCategory(req.params.id);

  res.status(200).json(result);
});

module.exports = {
  createCategory,
  getAllCategories,
  getCategoryManagementList,
  getCategoryById,
  updateCategory,
  deleteCategory,
};
