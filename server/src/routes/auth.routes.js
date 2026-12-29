const express = require("express");
const { register, login, me } = require("../controllers/auth.controller");
const validate = require("../middleware/validate.middleware");
const authenticate = require("../middleware/auth.middleware");
const requireSetupKey = require("../middleware/setup.middleware");
const { registerSchema, loginSchema } = require("../validators/auth.validator");

const router = express.Router();

router.post("/register", requireSetupKey, validate(registerSchema), register);
router.post("/login", validate(loginSchema), login);
router.get("/me", authenticate, me);

module.exports = router;
