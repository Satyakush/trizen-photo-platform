const bcrypt = require("bcryptjs");
const User = require("../models/User");
const generateToken = require("../utils/generateToken");

const publicUser = (user) => ({
  id: user._id.toString(),
  name: user.name,
  email: user.email,
  role: user.role,
});

const registerAdmin = async ({ name, email, password }) => {
  const normalizedEmail = email.trim().toLowerCase();
  const existingUser = await User.findOne({ email: normalizedEmail });

  if (existingUser) {
    const error = new Error("Email is already registered");
    error.statusCode = 409;
    throw error;
  }

  const hashedPassword = await bcrypt.hash(password, 12);

  try {
    const user = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      password: hashedPassword,
      role: "admin",
    });
    return publicUser(user);
  } catch (error) {
    // Protect against concurrent registration attempts on the unique index.
    if (error.code === 11000) {
      const conflict = new Error("Email is already registered");
      conflict.statusCode = 409;
      throw conflict;
    }
    throw error;
  }
};

const login = async ({ email, password }) => {
  const normalizedEmail = email.trim().toLowerCase();
  const user = await User.findOne({ email: normalizedEmail }).select("+password");

  if (!user || !(await bcrypt.compare(password, user.password))) {
    const error = new Error("Invalid email or password");
    error.statusCode = 401;
    throw error;
  }

  return {
    token: generateToken(user),
    user: publicUser(user),
  };
};

const getCurrentUser = async (userId) => {
  const user = await User.findById(userId).select("_id name email role");
  if (!user) {
    const error = new Error("Account no longer exists");
    error.statusCode = 401;
    throw error;
  }
  return publicUser(user);
};

module.exports = { registerAdmin, login, getCurrentUser };
