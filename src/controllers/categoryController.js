const catchAsync = require("../utils/catchAsync");
const { success } = require("../utils/response");
const AppError = require("../utils/AppError");
const { Category, Product } = require("../models");

exports.create = catchAsync(async (req, res) => {
  const category = await Category.create(req.body);
  return success(res, {
    message: "Category created successfully",
    data: category,
    statusCode: 201,
  });
});

exports.list = catchAsync(async (req, res) => {
  const categories = await Category.findAll({ order: [["name", "ASC"]] });
  return success(res, {
    message: "Categories fetched successfully",
    data: categories,
  });
});

exports.getOne = catchAsync(async (req, res) => {
  const category = await Category.findByPk(req.params.id, {
    include: [{ model: Product, as: "products" }],
  });
  if (!category) throw new AppError("Category not found", 404);
  return success(res, {
    message: "Category fetched successfully",
    data: category,
  });
});

exports.update = catchAsync(async (req, res) => {
  const category = await Category.findByPk(req.params.id);
  if (!category) throw new AppError("Category not found", 404);
  await category.update(req.body);
  return success(res, {
    message: "Category updated successfully",
    data: category,
  });
});

exports.remove = catchAsync(async (req, res) => {
  const category = await Category.findByPk(req.params.id);
  if (!category) throw new AppError("Category not found", 404);

  const productCount = await Product.count({
    where: { categoryId: category.id },
  });
  if (productCount > 0) {
    throw new AppError(
      "Cannot delete a category that still has products. Reassign or delete them first.",
      409,
    );
  }

  await category.destroy();
  return success(res, { message: "Category deleted successfully", data: {} });
});
