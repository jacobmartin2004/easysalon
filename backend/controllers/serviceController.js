const Service = require("../models/Service");
const Salon = require("../models/Salon");
const asyncHandler = require("../utils/asyncHandler");
const ApiError = require("../utils/apiError");
const { sendSuccess } = require("../utils/apiResponse");
const {
  ensureRequiredFields,
  validateNumber,
  validateObjectId,
} = require("../utils/validation");

const getOwnerSalon = async (ownerId) => {
  const salon = await Salon.findOne({ ownerId });

  if (!salon) {
    throw new ApiError(404, "Salon profile not found.");
  }

  return salon;
};

const addService = asyncHandler(async (req, res) => {
  const { name, price, duration } = req.body;

  ensureRequiredFields(
    { name, price, duration },
    ["name", "price", "duration"],
    "Service name, price, and duration are required."
  );

  validateNumber(price, "Price must be a valid number.");
  validateNumber(duration, "Duration must be a valid number.");

  const salon = await getOwnerSalon(req.user._id);

  const service = await Service.create({
    salonId: salon._id,
    name: name.trim(),
    price,
    duration,
  });

  sendSuccess(res, 201, "Service added successfully.", { service });
});

const updateService = asyncHandler(async (req, res) => {
  const { serviceId } = req.params;
  const { name, price, duration } = req.body;

  validateObjectId(serviceId, "Invalid service ID.");

  const salon = await getOwnerSalon(req.user._id);
  const service = await Service.findOne({ _id: serviceId, salonId: salon._id });

  if (!service) {
    throw new ApiError(404, "Service not found.");
  }

  if (name !== undefined) {
    service.name = name.trim();
  }

  if (price !== undefined) {
    validateNumber(price, "Price must be a valid number.");
    service.price = price;
  }

  if (duration !== undefined) {
    validateNumber(duration, "Duration must be a valid number.");
    service.duration = duration;
  }

  await service.save();

  sendSuccess(res, 200, "Service updated successfully.", { service });
});

const deleteService = asyncHandler(async (req, res) => {
  const { serviceId } = req.params;

  validateObjectId(serviceId, "Invalid service ID.");

  const salon = await getOwnerSalon(req.user._id);
  const service = await Service.findOneAndDelete({
    _id: serviceId,
    salonId: salon._id,
  });

  if (!service) {
    throw new ApiError(404, "Service not found.");
  }

  sendSuccess(res, 200, "Service deleted successfully.", { service });
});

const listServices = asyncHandler(async (req, res) => {
  const salon = await getOwnerSalon(req.user._id);
  const services = await Service.find({ salonId: salon._id }).sort({ createdAt: -1 });

  sendSuccess(res, 200, "Services fetched successfully.", { services });
});

const listPublicServices = asyncHandler(async (req, res) => {
  const { salonId } = req.params;

  validateObjectId(salonId, "Invalid salon ID.");

  const salon = await Salon.findById(salonId);

  if (!salon) {
    throw new ApiError(404, "Salon not found.");
  }

  const services = await Service.find({ salonId }).sort({ createdAt: -1 });

  sendSuccess(res, 200, "Services fetched successfully.", { services });
});

module.exports = {
  addService,
  updateService,
  deleteService,
  listServices,
  listPublicServices,
};
