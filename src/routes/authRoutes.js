const express = require("express");
const router = express.Router();

const authController = require("../controllers/authController");
const authenticateToken = require("../middleware/authenticate");
const validate = require("../middleware/validate");
const { register, login } = require("../validators/authValidators");

router.post("/register", validate(register), authController.register);
router.post("/login", validate(login), authController.login);
router.post("/logout", authenticateToken, authController.logout);
router.get("/me", authenticateToken, authController.me);

module.exports = router;
