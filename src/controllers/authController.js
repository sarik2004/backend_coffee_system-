const catchAsync = require("../utils/catchAsync");
const { success } = require("../utils/response");
const authService = require("../services/authService");

exports.register = catchAsync(async (req, res) => {
  const { name, email, password, phone, role } = req.body;
  const result = await authService.register({
    name,
    email,
    password,
    phone,
    role,
  });
  return success(res, {
    message: "Account created successfully",
    data: result,
    statusCode: 201,
  });
});

exports.login = catchAsync(async (req, res) => {
  const { email, password } = req.body;
  const result = await authService.login({ email, password });
  return success(res, { message: "Login successful", data: result });
});

exports.logout = catchAsync(async (req, res) => {
  return success(res, { message: "Logged out successfully", data: {} });
});

exports.me = catchAsync(async (req, res) => {
  const user = await authService.getMe(req.user.id);
  return success(res, { message: "Current user fetched", data: user });
});
