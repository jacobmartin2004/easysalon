const Salon = require("../models/Salon");
const asyncHandler = require("../utils/asyncHandler");
const ApiError = require("../utils/apiError");
const { sendSuccess } = require("../utils/apiResponse");
const { ensureRequiredFields, validateObjectId } = require("../utils/validation");

const normalizeBarberNames = (barberNames) => {
  if (!Array.isArray(barberNames)) {
    return [];
  }

  return barberNames
    .map((name) => (typeof name === "string" ? name.trim() : ""))
    .filter(Boolean);
};

const normalizeStatus = (status) => (typeof status === "string" ? status.trim().toUpperCase() : status);

const validateAvailableBarbers = (availableBarbers, barberNames) => {
  const parsedAvailableBarbers = Number(availableBarbers);

  if (!Number.isInteger(parsedAvailableBarbers) || parsedAvailableBarbers < 1) {
    throw new ApiError(400, "Available barbers must be a whole number greater than 0.");
  }

  if (barberNames.length > 0 && parsedAvailableBarbers > barberNames.length) {
    throw new ApiError(400, "Available barbers cannot exceed the number of barber names provided.");
  }

  return parsedAvailableBarbers;
};

const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const createSalon = asyncHandler(async (req, res) => {
  const {
    salonName,
    phone,
    address,
    pincode,
    state,
    district,
    localArea,
    status,
    availableBarbers,
    barberNames,
  } = req.body;

  ensureRequiredFields(
    { salonName, phone, address, pincode, state, district, localArea },
    ["salonName", "phone", "address", "pincode", "state", "district", "localArea"],
    "Salon name, phone, address, pincode, state, district, and local area are required."
  );

  const existingSalon = await Salon.findOne({ ownerId: req.user._id });

  if (existingSalon) {
    throw new ApiError(409, "This owner already has a salon profile.");
  }

  const normalizedBarberNames = normalizeBarberNames(barberNames);
  const parsedAvailableBarbers = validateAvailableBarbers(
    availableBarbers ?? (normalizedBarberNames.length || 1),
    normalizedBarberNames
  );

  const salon = await Salon.create({
    ownerId: req.user._id,
    salonName: salonName.trim(),
    phone: phone.trim(),
    address: address.trim(),
    pincode: pincode.trim(),
    state: state.trim(),
    district: district.trim(),
    localArea: localArea.trim(),
    status: normalizeStatus(status) || "OPEN",
    availableBarbers: parsedAvailableBarbers,
    barberNames: normalizedBarberNames,
  });

  sendSuccess(res, 201, "Salon created successfully.", { salon });
});

const updateSalon = asyncHandler(async (req, res) => {
  const salon = await Salon.findOne({ ownerId: req.user._id });

  if (!salon) {
    throw new ApiError(404, "Salon profile not found.");
  }

  const {
    salonName,
    phone,
    address,
    pincode,
    state,
    district,
    localArea,
    status,
    availableBarbers,
    barberNames,
  } = req.body;

  if (salonName !== undefined) {
    salon.salonName = salonName.trim();
  }

  if (phone !== undefined) {
    salon.phone = phone.trim();
  }

  if (address !== undefined) {
    salon.address = address.trim();
  }

  if (pincode !== undefined) {
    salon.pincode = pincode.trim();
  }

  if (state !== undefined) {
    salon.state = state.trim();
  }

  if (district !== undefined) {
    salon.district = district.trim();
  }

  if (localArea !== undefined) {
    salon.localArea = localArea.trim();
  }

  if (status !== undefined) {
    salon.status = normalizeStatus(status);
  }

  const normalizedBarberNames =
    barberNames !== undefined ? normalizeBarberNames(barberNames) : salon.barberNames;

  if (barberNames !== undefined) {
    salon.barberNames = normalizedBarberNames;
  }

  if (availableBarbers !== undefined || barberNames !== undefined) {
    salon.availableBarbers = validateAvailableBarbers(
      availableBarbers !== undefined ? availableBarbers : salon.availableBarbers,
      normalizedBarberNames
    );
  }

  await salon.save();

  sendSuccess(res, 200, "Salon updated successfully.", { salon });
});

const getSalonDetails = asyncHandler(async (req, res) => {
  const salon = await Salon.findOne({ ownerId: req.user._id }).populate(
    "ownerId",
    "name email role"
  );

  if (!salon) {
    throw new ApiError(404, "Salon profile not found.");
  }

  sendSuccess(res, 200, "Salon details fetched successfully.", { salon });
});

const getPublicSalonDetails = asyncHandler(async (req, res) => {
  const { salonId } = req.params;

  validateObjectId(salonId, "Invalid salon ID.");

  const salon = await Salon.findById(salonId).populate("ownerId", "name");

  if (!salon) {
    throw new ApiError(404, "Salon not found.");
  }

  sendSuccess(res, 200, "Salon details fetched successfully.", { salon });
});

const searchSalons = asyncHandler(async (req, res) => {
  const query = (req.query.query || req.query.q || "").trim();

  if (!query) {
    return sendSuccess(res, 200, "Salons fetched successfully.", { salons: [] });
  }

  const safeQuery = escapeRegex(query);
  const pattern = new RegExp(safeQuery, "i");

  const salons = await Salon.find({
    $or: [
      { salonName: pattern },
      { pincode: pattern },
      { district: pattern },
      { localArea: pattern },
      { state: pattern },
      { address: pattern },
    ],
  })
    .select(
      "salonName phone address pincode state district localArea status availableBarbers barberNames createdAt"
    )
    .sort({ createdAt: -1 })
    .limit(24);

  sendSuccess(res, 200, "Salons fetched successfully.", { salons });
});

module.exports = {
  createSalon,
  updateSalon,
  getSalonDetails,
  getPublicSalonDetails,
  searchSalons,
};
