const catchAsync = require("../utils/catchAsync");
const { success } = require("../utils/response");
const AppError = require("../utils/AppError");
const { Expense } = require("../models");
const reportService = require("../services/reportService");

exports.create = catchAsync(async (req, res) => {
  const { category, description, amount, expenseDate } = req.body;
  const expense = await Expense.create({
    category,
    description,
    amount,
    expenseDate,
    createdBy: req.user.id,
  });
  return success(res, {
    message: "Expense recorded successfully",
    data: expense,
    statusCode: 201,
  });
});

exports.list = catchAsync(async (req, res) => {
  const { category, page = 1, limit = 20 } = req.query;
  const where = {};
  if (category) where.category = category;

  const offset = (Number(page) - 1) * Number(limit);
  const { rows, count } = await Expense.findAndCountAll({
    where,
    include: [{ association: "creator", attributes: ["id", "name"] }],
    limit: Number(limit),
    offset,
    order: [["expenseDate", "DESC"]],
  });

  return success(res, {
    message: "Expenses fetched successfully",
    data: rows,
    meta: {
      total: count,
      page: Number(page),
      limit: Number(limit),
      totalPages: Math.ceil(count / limit),
    },
  });
});

exports.getOne = catchAsync(async (req, res) => {
  const expense = await Expense.findByPk(req.params.id);
  if (!expense) throw new AppError("Expense not found", 404);
  return success(res, {
    message: "Expense fetched successfully",
    data: expense,
  });
});

exports.update = catchAsync(async (req, res) => {
  const expense = await Expense.findByPk(req.params.id);
  if (!expense) throw new AppError("Expense not found", 404);
  await expense.update(req.body);
  return success(res, {
    message: "Expense updated successfully",
    data: expense,
  });
});

exports.remove = catchAsync(async (req, res) => {
  const expense = await Expense.findByPk(req.params.id);
  if (!expense) throw new AppError("Expense not found", 404);
  await expense.destroy();
  return success(res, { message: "Expense deleted successfully", data: {} });
});

exports.report = catchAsync(async (req, res) => {
  const { range = "monthly" } = req.query;
  const report = await reportService.expensesReport({ range });
  return success(res, {
    message: "Expense report fetched successfully",
    data: report,
  });
});
