const bcrypt = require("bcrypt");

const User = require("../models/User");
const asyncHandler = require("../utils/asyncHandler");
const ApiError = require("../utils/apiError");
const { sendSuccess } = require("../utils/apiResponse");
const { generateToken } = require("../utils/jwt");
const {
  ensureRequiredFields,
  validateEmail,
  validateMinLength,
} = require("../utils/validation");

const register = asyncHandler(async (req, res) => {
  const { name, email, password } = req.body;

  ensureRequiredFields(
    { name, email, password },
    ["name", "email", "password"],
    "Name, email, and password are required."
  );

  validateEmail(email);
  validateMinLength(password, 6, "Password must be at least 6 characters long.");

  const existingUser = await User.findOne({ email: email.toLowerCase() });

  if (existingUser) {
    throw new ApiError(409, "A user with this email already exists.");
  }

  const hashedPassword = await bcrypt.hash(password, 10);

  const user = await User.create({
    name: name.trim(),
    email: email.toLowerCase().trim(),
    password: hashedPassword,
    role: "OWNER",
  });

  const token = generateToken({
    userId: user._id.toString(),
    role: user.role,
  });

  sendSuccess(
    res,
    201,
    "Owner registered successfully.",
    {
      user: user.toSafeObject(),
      token,
    }
  );
});

const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  ensureRequiredFields(
    { email, password },
    ["email", "password"],
    "Email and password are required."
  );

  validateEmail(email);

  const user = await User.findOne({ email: email.toLowerCase().trim() });

  if (!user) {
    throw new ApiError(401, "Invalid email or password.");
  }

  const isPasswordValid = await bcrypt.compare(password, user.password);

  if (!isPasswordValid) {
    throw new ApiError(401, "Invalid email or password.");
  }

  const token = generateToken({
    userId: user._id.toString(),
    role: user.role,
  });

  sendSuccess(
    res,
    200,
    "Login successful.",
    {
      user: user.toSafeObject(),
      token,
    }
  );
});

module.exports = {
  register,
  login,
};
