const express = require("express");
const { login, me } = require("../controllers/auth.controller");
const validate = require("../middleware/validate.middleware");
const authenticate = require("../middleware/auth.middleware");
const { loginSchema } = require("../validators/auth.validator");

const router = express.Router();

// Public access is limited to signing in with an account provisioned by an admin.
router.post("/login", validate(loginSchema), login);
router.get("/me", authenticate, me);

module.exports = router;
