const catchAsync = require("../utils/catchAsync");
const { success } = require("../utils/response");
const reportService = require("../services/reportService");

exports.dashboard = catchAsync(async (req, res) => {
  const data = await reportService.dashboard();
  return success(res, {
    message: "Dashboard stats fetched successfully",
    data,
  });
});

exports.sales = catchAsync(async (req, res) => {
  const { range = "today", startDate, endDate } = req.query;
  const data = await reportService.salesReport({ range, startDate, endDate });
  return success(res, { message: "Sales report fetched successfully", data });
});

exports.expenses = catchAsync(async (req, res) => {
  const { range = "monthly" } = req.query;
  const data = await reportService.expensesReport({ range });
  return success(res, {
    message: "Expenses report fetched successfully",
    data,
  });
});

exports.profit = catchAsync(async (req, res) => {
  const { range = "today", startDate, endDate } = req.query;
  const data = await reportService.profitReport({ range, startDate, endDate });
  return success(res, { message: "Profit report fetched successfully", data });
});

exports.bestSelling = catchAsync(async (req, res) => {
  const { limit = 10, range = "month" } = req.query;
  const data = await reportService.bestSellingProducts({
    limit: Number(limit),
    range,
  });
  return success(res, {
    message: "Best-selling products fetched successfully",
    data,
  });
});

exports.customers = catchAsync(async (req, res) => {
  const data = await reportService.customerReport();
  return success(res, {
    message: "Customer report fetched successfully",
    data,
  });
});
