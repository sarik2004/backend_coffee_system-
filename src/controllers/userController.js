const bcrypt = require("bcrypt");
const catchAsync = require("../utils/catchAsync");
const { success } = require("../utils/response");
const AppError = require("../utils/AppError");
const { User, Permission, UserPermission } = require("../models");

const SALT_ROUNDS = 10;

exports.list = catchAsync(async (req, res) => {
  const { role, status } = req.query;
  const where = {};
  if (role) where.role = role;
  if (status) where.status = status;

  const users = await User.findAll({
    where,
    include: [
      {
        model: Permission,
        as: "permissions",
        attributes: ["id", "name"],
        through: { attributes: [] },
      },
    ],
    order: [["createdAt", "DESC"]],
  });
  return success(res, { message: "Users fetched successfully", data: users });
});

exports.getOne = catchAsync(async (req, res) => {
  const user = await User.findByPk(req.params.id, {
    include: [
      {
        model: Permission,
        as: "permissions",
        attributes: ["id", "name"],
        through: { attributes: [] },
      },
    ],
  });
  if (!user) throw new AppError("User not found", 404);
  return success(res, { message: "User fetched successfully", data: user });
});

exports.create = catchAsync(async (req, res) => {
  const { name, email, password, phone, role, permissionIds } = req.body;

  const existing = await User.findOne({ where: { email } });
  if (existing)
    throw new AppError("An account with this email already exists", 409);

  const hashed = await bcrypt.hash(password, SALT_ROUNDS);
  const user = await User.create({
    name,
    email,
    password: hashed,
    phone,
    role: role || "staff",
  });

  if (
    Array.isArray(permissionIds) &&
    permissionIds.length > 0 &&
    user.role === "staff"
  ) {
    await user.setPermissions(permissionIds);
  }

  const created = await User.findByPk(user.id, {
    include: [
      {
        model: Permission,
        as: "permissions",
        attributes: ["id", "name"],
        through: { attributes: [] },
      },
    ],
  });

  return success(res, {
    message: "User created successfully",
    data: created,
    statusCode: 201,
  });
});

exports.update = catchAsync(async (req, res) => {
  const user = await User.findByPk(req.params.id);
  if (!user) throw new AppError("User not found", 404);

  const { name, phone, role, password } = req.body;
  const updateData = { name, phone, role };

  if (password) {
    updateData.password = await bcrypt.hash(password, SALT_ROUNDS);
  }

  await user.update(updateData);

  const updated = await User.findByPk(user.id, {
    include: [
      {
        model: Permission,
        as: "permissions",
        attributes: ["id", "name"],
        through: { attributes: [] },
      },
    ],
  });

  return success(res, { message: "User updated successfully", data: updated });
});

exports.remove = catchAsync(async (req, res) => {
  const user = await User.findByPk(req.params.id);
  if (!user) throw new AppError("User not found", 404);

  if (user.id === req.user.id) {
    throw new AppError("You cannot delete your own account", 400);
  }

  await user.destroy();
  return success(res, { message: "User deleted successfully", data: {} });
});

exports.updateStatus = catchAsync(async (req, res) => {
  const user = await User.findByPk(req.params.id);
  if (!user) throw new AppError("User not found", 404);

  const { status } = req.body;
  if (!["active", "inactive"].includes(status)) {
    throw new AppError("status must be 'active' or 'inactive'", 422);
  }

  user.status = status;
  await user.save();
  return success(res, {
    message: "User status updated successfully",
    data: user,
  });
});

exports.getPermissions = catchAsync(async (req, res) => {
  const user = await User.findByPk(req.params.id, {
    include: [
      { model: Permission, as: "permissions", through: { attributes: [] } },
    ],
  });
  if (!user) throw new AppError("User not found", 404);

  const allPermissions = await Permission.findAll({ order: [["name", "ASC"]] });
  const grantedIds = new Set(user.permissions.map((p) => p.id));

  const permissions = allPermissions.map((p) => ({
    id: p.id,
    name: p.name,
    description: p.description,
    granted: grantedIds.has(p.id),
  }));

  return success(res, {
    message: "User permissions fetched successfully",
    data: permissions,
  });
});

exports.updatePermissions = catchAsync(async (req, res) => {
  const user = await User.findByPk(req.params.id);
  if (!user) throw new AppError("User not found", 404);

  const { permissionIds } = req.body;
  if (!Array.isArray(permissionIds)) {
    throw new AppError("permissionIds must be an array of permission ids", 422);
  }

  if (user.role === "admin") {
    throw new AppError(
      "Admin accounts already have full access; individual permissions do not apply",
      400,
    );
  }

  await user.setPermissions(permissionIds);

  const updated = await User.findByPk(user.id, {
    include: [
      {
        model: Permission,
        as: "permissions",
        attributes: ["id", "name"],
        through: { attributes: [] },
      },
    ],
  });

  return success(res, {
    message: "User permissions updated successfully",
    data: updated,
  });
});
