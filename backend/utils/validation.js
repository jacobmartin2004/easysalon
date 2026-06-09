const mongoose = require("mongoose");

const ApiError = require("./apiError");

const ensureRequiredFields = (payload, requiredFields, message) => {
  const missingFields = requiredFields.filter((field) => {
    const value = payload[field];
    return value === undefined || value === null || value === "";
  });

  if (missingFields.length > 0) {
    throw new ApiError(400, message || `Missing required fields: ${missingFields.join(", ")}`);
  }
};

const validateEmail = (email) => {
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if (!emailPattern.test(email)) {
    throw new ApiError(400, "Please provide a valid email address.");
  }
};

const validateMinLength = (value, minLength, message) => {
  if (typeof value !== "string" || value.trim().length < minLength) {
    throw new ApiError(400, message);
  }
};

const validateNumber = (value, message) => {
  if (value === "" || Number.isNaN(Number(value))) {
    throw new ApiError(400, message);
  }
};

const validateObjectId = (value, message) => {
  if (!mongoose.Types.ObjectId.isValid(value)) {
    throw new ApiError(400, message);
  }
};

module.exports = {
  ensureRequiredFields,
  validateEmail,
  validateMinLength,
  validateNumber,
  validateObjectId,
};
