const express = require("express");
const router = express.Router();

const tableController = require("../controllers/tableController");
const authenticateToken = require("../middleware/authenticate");
const requireRole = require("../middleware/requireRole");
const validate = require("../middleware/validate");
const { createTable, updateStatus } = require("../validators/tableValidators");

// Public: customers need to see available tables when starting an order.
router.get("/", tableController.list);
router.get("/:id", tableController.getOne);

// The permission list in the spec has no dedicated table_* permission, so
// table management (create/update/delete layout) is restricted to admins.
// Status updates (occupied/available) also happen automatically via the
// order flow, but admins/staff with order_update effectively drive that.
router.post(
  "/",
  authenticateToken,
  requireRole("admin"),
  validate(createTable),
  tableController.create,
);
router.put(
  "/:id",
  authenticateToken,
  requireRole("admin"),
  tableController.update,
);
router.delete(
  "/:id",
  authenticateToken,
  requireRole("admin"),
  tableController.remove,
);
router.patch(
  "/:id/status",
  authenticateToken,
  requireRole("admin"),
  validate(updateStatus),
  tableController.updateStatus,
);

module.exports = router;
