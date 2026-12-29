const authService = require("../services/auth.service");

const login = async (req, res, next) => {
  try {
    const result = await authService.login(req.body);
    res.status(200).json({ success: true, message: "Login successful", data: result });
  } catch (error) { next(error); }
};

const me = async (req, res, next) => {
  try {
    const user = await authService.getCurrentUser(req.user.id);
    res.status(200).json({ success: true, data: user });
  } catch (error) { next(error); }
};

module.exports = { login, me };
