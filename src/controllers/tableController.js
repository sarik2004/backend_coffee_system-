const catchAsync = require("../utils/catchAsync");
const { success } = require("../utils/response");
const AppError = require("../utils/AppError");
const { Table } = require("../models");

exports.create = catchAsync(async (req, res) => {
  const table = await Table.create(req.body);
  return success(res, {
    message: "Table created successfully",
    data: table,
    statusCode: 201,
  });
});

exports.list = catchAsync(async (req, res) => {
  const { status } = req.query;
  const where = status ? { status } : {};
  const tables = await Table.findAll({
    where,
    order: [["tableNumber", "ASC"]],
  });
  return success(res, { message: "Tables fetched successfully", data: tables });
});

exports.getOne = catchAsync(async (req, res) => {
  const table = await Table.findByPk(req.params.id);
  if (!table) throw new AppError("Table not found", 404);
  return success(res, { message: "Table fetched successfully", data: table });
});

exports.update = catchAsync(async (req, res) => {
  const table = await Table.findByPk(req.params.id);
  if (!table) throw new AppError("Table not found", 404);
  await table.update(req.body);
  return success(res, { message: "Table updated successfully", data: table });
});

exports.remove = catchAsync(async (req, res) => {
  const table = await Table.findByPk(req.params.id);
  if (!table) throw new AppError("Table not found", 404);
  await table.destroy();
  return success(res, { message: "Table deleted successfully", data: {} });
});

exports.updateStatus = catchAsync(async (req, res) => {
  const table = await Table.findByPk(req.params.id);
  if (!table) throw new AppError("Table not found", 404);
  table.status = req.body.status;
  await table.save();
  return success(res, {
    message: "Table status updated successfully",
    data: table,
  });
});
