const { Op } = require("sequelize");
const catchAsync = require("../utils/catchAsync");
const { success } = require("../utils/response");
const AppError = require("../utils/AppError");
const { Product, ProductImage, Category } = require("../models");

const includeImages = [
  { model: ProductImage, as: "images" },
  { model: Category, as: "category" },
];

exports.create = catchAsync(async (req, res) => {
  const {
    name,
    description,
    categoryId,
    price,
    costPrice,
    stock,
    lowStockLimit,
    status,
  } = req.body;

  const category = await Category.findByPk(categoryId);
  if (!category) throw new AppError("Category not found", 404);

  const product = await Product.create({
    name,
    description,
    categoryId,
    price,
    costPrice: costPrice || 0,
    stock: stock || 0,
    lowStockLimit: lowStockLimit || 10,
    status: status || "active",
  });

  if (req.files && req.files.length > 0) {
    const images = req.files.map((file, idx) => ({
      productId: product.id,
      image: `/uploads/products/${file.filename}`,
      isPrimary: idx === 0,
    }));
    await ProductImage.bulkCreate(images);
  }

  const created = await Product.findByPk(product.id, {
    include: includeImages,
  });
  return success(res, {
    message: "Product created successfully",
    data: created,
    statusCode: 201,
  });
});

exports.list = catchAsync(async (req, res) => {
  const { page = 1, limit = 20, status, categoryId } = req.query;
  const where = {};
  if (status) where.status = status;
  if (categoryId) where.categoryId = categoryId;

  const offset = (Number(page) - 1) * Number(limit);

  const { rows, count } = await Product.findAndCountAll({
    where,
    include: includeImages,
    limit: Number(limit),
    offset,
    order: [["createdAt", "DESC"]],
  });

  return success(res, {
    message: "Products fetched successfully",
    data: rows,
    meta: {
      total: count,
      page: Number(page),
      limit: Number(limit),
      totalPages: Math.ceil(count / limit),
    },
  });
});

exports.search = catchAsync(async (req, res) => {
  const { q = "" } = req.query;
  const products = await Product.findAll({
    where: { name: { [Op.like]: `%${q}%` }, status: "active" },
    include: includeImages,
    limit: 50,
  });
  return success(res, {
    message: "Search results fetched successfully",
    data: products,
  });
});

exports.byCategory = catchAsync(async (req, res) => {
  const products = await Product.findAll({
    where: { categoryId: req.params.categoryId, status: "active" },
    include: includeImages,
    order: [["name", "ASC"]],
  });
  return success(res, {
    message: "Products fetched successfully",
    data: products,
  });
});

exports.getOne = catchAsync(async (req, res) => {
  const product = await Product.findByPk(req.params.id, {
    include: includeImages,
  });
  if (!product) throw new AppError("Product not found", 404);
  return success(res, {
    message: "Product fetched successfully",
    data: product,
  });
});

exports.update = catchAsync(async (req, res) => {
  const product = await Product.findByPk(req.params.id);
  if (!product) throw new AppError("Product not found", 404);

  if (req.body.categoryId) {
    const category = await Category.findByPk(req.body.categoryId);
    if (!category) throw new AppError("Category not found", 404);
  }

  await product.update(req.body);

  if (req.files && req.files.length > 0) {
    const images = req.files.map((file) => ({
      productId: product.id,
      image: `/uploads/products/${file.filename}`,
      isPrimary: false,
    }));
    await ProductImage.bulkCreate(images);
  }

  const updated = await Product.findByPk(product.id, {
    include: includeImages,
  });
  return success(res, {
    message: "Product updated successfully",
    data: updated,
  });
});

exports.remove = catchAsync(async (req, res) => {
  const product = await Product.findByPk(req.params.id);
  if (!product) throw new AppError("Product not found", 404);
  await product.destroy();
  return success(res, { message: "Product deleted successfully", data: {} });
});

exports.deleteImage = catchAsync(async (req, res) => {
  const image = await ProductImage.findByPk(req.params.imageId);
  if (!image) throw new AppError("Image not found", 404);
  await image.destroy();
  return success(res, { message: "Image deleted successfully", data: {} });
});

exports.setPrimaryImage = catchAsync(async (req, res) => {
  const image = await ProductImage.findByPk(req.params.imageId);
  if (!image) throw new AppError("Image not found", 404);

  await ProductImage.update(
    { isPrimary: false },
    { where: { productId: image.productId } },
  );
  image.isPrimary = true;
  await image.save();

  return success(res, {
    message: "Primary image updated successfully",
    data: image,
  });
});
