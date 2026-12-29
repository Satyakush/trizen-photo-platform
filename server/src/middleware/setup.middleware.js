const crypto = require("crypto");

const requireSetupKey = (req, res, next) => {
  const configuredKey = process.env.ADMIN_SETUP_KEY;
  const providedKey = req.get("x-admin-setup-key");

  if (!configuredKey) {
    return res.status(503).json({
      success: false,
      message: "Admin registration is not configured",
    });
  }

  if (typeof providedKey !== "string") {
    return res.status(403).json({
      success: false,
      message: "Invalid admin setup key",
    });
  }

  const expected = Buffer.from(configuredKey, "utf8");
  const received = Buffer.from(providedKey, "utf8");

  // timingSafeEqual requires equal-length buffers.
  const matches =
    expected.length === received.length &&
    crypto.timingSafeEqual(expected, received);

  if (!matches) {
    return res.status(403).json({
      success: false,
      message: "Invalid admin setup key",
    });
  }

  return next();
};

module.exports = requireSetupKey;
