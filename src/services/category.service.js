const Category = require("../models/Category.model");

const AppError = require("../utils/AppError");

const createCategory = async (categoryData) => {
  const { name, type, icon } = categoryData;

  const existingCategory = await Category.findOne({
    name: name.trim(),
  });

  if (existingCategory) {
    throw new AppError("Category already exists", 409);
  }

  const category = await Category.create({
    name: name.trim(),
    type,
    icon,
  });

  return {
    success: true,
    message: "Category created successfully",
    data: category,
  };
};

const getAllCategories = async (includeInactive = false) => {
  const filter = includeInactive ? {} : { isActive: true };
  const categories = await Category.find(filter).sort({ name: 1 });

  return {
    success: true,
    data: categories,
  };
};

const getCategoryById = async (categoryId) => {
  const category = await Category.findById(categoryId);

  if (!category) {
    throw new AppError("Category not found", 404);
  }

  return {
    success: true,
    data: category,
  };
};

const updateCategory = async (categoryId, categoryData) => {
  const category = await Category.findById(categoryId);

  if (!category) {
    throw new AppError("Category not found", 404);
  }

  if (categoryData.name !== undefined) {
    const existingCategory = await Category.findOne({
      name: categoryData.name.trim(),
      _id: { $ne: category._id },
    });

    if (existingCategory) {
      throw new AppError("Category already exists", 409);
    }

    category.name = categoryData.name.trim();
  }

  if (categoryData.type !== undefined) {
    category.type = categoryData.type;
  }

  if (categoryData.icon !== undefined) {
    category.icon = categoryData.icon;
  }

  if (categoryData.isActive !== undefined) {
    category.isActive = categoryData.isActive;
  }

  try {
    await category.save();
  } catch (error) {
    if (error.code === 11000) {
      throw new AppError("Category already exists", 409);
    }

    throw error;
  }

  return {
    success: true,
    message: "Category updated successfully",
    data: category,
  };
};

const deleteCategory = async (categoryId) => {
  const category = await Category.findById(categoryId);

  if (!category) {
    throw new AppError("Category not found", 404);
  }

  category.isActive = false;
  await category.save();

  return {
    success: true,
    message: "Category deactivated successfully",
  };
};

module.exports = {
  createCategory,
  getAllCategories,
  getCategoryById,
  updateCategory,
  deleteCategory,
};
