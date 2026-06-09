const Queue = require("../models/Queue");
const QueueActivity = require("../models/QueueActivity");
const Salon = require("../models/Salon");
const asyncHandler = require("../utils/asyncHandler");
const ApiError = require("../utils/apiError");
const { sendSuccess } = require("../utils/apiResponse");
const {
  ensureRequiredFields,
  validateObjectId,
  validateNumber,
} = require("../utils/validation");

const getNextTokenNumber = async (salonId) => {
  const latestQueueEntry = await Queue.findOne({ salonId })
    .sort({ tokenNumber: -1 })
    .select("tokenNumber");

  return latestQueueEntry ? latestQueueEntry.tokenNumber + 1 : 1;
};

const getQueueSummary = async (salonId) => {
  const [waitingCount, inProgressCount, completedCount] = await Promise.all([
    Queue.countDocuments({ salonId, status: "WAITING" }),
    Queue.countDocuments({ salonId, status: "IN_PROGRESS" }),
    Queue.countDocuments({ salonId, status: "COMPLETED" }),
  ]);

  return {
    waitingCount,
    inProgressCount,
    completedCount,
    totalActiveCount: waitingCount + inProgressCount,
  };
};

const getActivityDate = (date = new Date()) => date.toISOString().slice(0, 10);

const logQueueActivity = async ({
  salonId,
  barberName,
  actionType,
  count = 0,
  waitingCountAfterAction = 0,
  shopStatus = null,
}) => {
  await QueueActivity.create({
    salonId,
    barberName,
    actionType,
    count,
    waitingCountAfterAction,
    shopStatus,
    activityDate: getActivityDate(),
  });
};

const validateBarberNameForSalon = (salon, barberName) => {
  if (!barberName || typeof barberName !== "string" || !barberName.trim()) {
    throw new ApiError(400, "Barber name is required.");
  }

  const normalizedBarberName = barberName.trim();

  if (!salon.barberNames?.includes(normalizedBarberName)) {
    throw new ApiError(400, "Select a valid barber from the salon profile.");
  }

  return normalizedBarberName;
};

const getOwnerSalon = async (ownerId) => {
  const salon = await Salon.findOne({ ownerId });

  if (!salon) {
    throw new ApiError(404, "Salon profile not found.");
  }

  return salon;
};

const addCustomerToQueue = asyncHandler(async (req, res) => {
  const { salonId, customerName } = req.body;

  ensureRequiredFields(
    { salonId, customerName },
    ["salonId", "customerName"],
    "Salon ID and customer name are required."
  );

  validateObjectId(salonId, "Invalid salon ID.");

  const salon = await Salon.findById(salonId);

  if (!salon) {
    throw new ApiError(404, "Salon not found.");
  }

  const tokenNumber = await getNextTokenNumber(salonId);

  const queueEntry = await Queue.create({
    salonId,
    tokenNumber,
    customerName: customerName.trim(),
    status: "WAITING",
  });

  const summary = await getQueueSummary(salonId);

  sendSuccess(
    res,
    201,
    "Customer added to queue successfully.",
    {
      queueEntry,
      waitingCount: summary.waitingCount,
    }
  );
});

const getCurrentQueue = asyncHandler(async (req, res) => {
  const { salonId } = req.params;

  validateObjectId(salonId, "Invalid salon ID.");

  const salon = await Salon.findById(salonId);

  if (!salon) {
    throw new ApiError(404, "Salon not found.");
  }

  const queue = await Queue.find({
    salonId,
    status: { $in: ["WAITING", "IN_PROGRESS"] },
  }).sort({ tokenNumber: 1 });

  const summary = await getQueueSummary(salonId);

  sendSuccess(
    res,
    200,
    "Queue fetched successfully.",
    {
      queue,
      summary,
    }
  );
});

const startService = asyncHandler(async (req, res) => {
  const { queueId } = req.params;

  validateObjectId(queueId, "Invalid queue ID.");

  const queueEntry = await Queue.findById(queueId);

  if (!queueEntry) {
    throw new ApiError(404, "Queue entry not found.");
  }

  const salon = await Salon.findOne({
    _id: queueEntry.salonId,
    ownerId: req.user._id,
  });

  if (!salon) {
    throw new ApiError(403, "You are not authorized to manage this queue.");
  }

  if (queueEntry.status !== "WAITING") {
    throw new ApiError(400, "Only waiting customers can be started.");
  }

  const existingInProgress = await Queue.findOne({
    salonId: queueEntry.salonId,
    status: "IN_PROGRESS",
  });

  const inProgressCount = await Queue.countDocuments({
    salonId: queueEntry.salonId,
    status: "IN_PROGRESS",
  });

  if (inProgressCount >= salon.availableBarbers) {
    throw new ApiError(409, "All available barbers are currently occupied.");
  }

  queueEntry.status = "IN_PROGRESS";
  queueEntry.startedAt = new Date();
  await queueEntry.save();

  const summary = await getQueueSummary(queueEntry.salonId);

  sendSuccess(
    res,
    200,
    "Service started successfully.",
    {
      queueEntry,
      summary,
    }
  );
});

const completeService = asyncHandler(async (req, res) => {
  const { queueId } = req.params;

  validateObjectId(queueId, "Invalid queue ID.");

  const queueEntry = await Queue.findById(queueId);

  if (!queueEntry) {
    throw new ApiError(404, "Queue entry not found.");
  }

  const salon = await Salon.findOne({
    _id: queueEntry.salonId,
    ownerId: req.user._id,
  });

  if (!salon) {
    throw new ApiError(403, "You are not authorized to manage this queue.");
  }

  if (queueEntry.status !== "IN_PROGRESS") {
    throw new ApiError(400, "Only in-progress services can be completed.");
  }

  queueEntry.status = "COMPLETED";
  queueEntry.completedAt = new Date();
  await queueEntry.save();

  const summary = await getQueueSummary(queueEntry.salonId);

  sendSuccess(
    res,
    200,
    "Service completed successfully.",
    {
      queueEntry,
      summary,
    }
  );
});

const addWalkInsToQueue = asyncHandler(async (req, res) => {
  const { count, barberName } = req.body;

  ensureRequiredFields({ count }, ["count"], "Count is required.");
  validateNumber(count, "Count must be a valid number.");

  const parsedCount = Number(count);

  if (!Number.isInteger(parsedCount) || parsedCount < 1 || parsedCount > 50) {
    throw new ApiError(400, "Count must be a whole number between 1 and 50.");
  }

  const salon = await getOwnerSalon(req.user._id);
  const normalizedBarberName = validateBarberNameForSalon(salon, barberName);
  let nextTokenNumber = await getNextTokenNumber(salon._id);
  const queueEntries = [];

  for (let index = 0; index < parsedCount; index += 1) {
    queueEntries.push({
      salonId: salon._id,
      tokenNumber: nextTokenNumber,
      customerName: `Walk-in ${nextTokenNumber}`,
      status: "WAITING",
    });

    nextTokenNumber += 1;
  }

  await Queue.insertMany(queueEntries);
  const summary = await getQueueSummary(salon._id);
  await logQueueActivity({
    salonId: salon._id,
    barberName: normalizedBarberName,
    actionType: "INCREASE_WAITING",
    count: parsedCount,
    waitingCountAfterAction: summary.waitingCount,
    shopStatus: salon.status,
  });

  sendSuccess(res, 201, "Waiting count increased successfully.", {
    addedCount: parsedCount,
    summary,
  });
});

const removeLatestWaitingCustomer = asyncHandler(async (req, res) => {
  const salon = await getOwnerSalon(req.user._id);
  const normalizedBarberName = validateBarberNameForSalon(salon, req.body.barberName);

  const latestWaitingEntry = await Queue.findOne({
    salonId: salon._id,
    status: "WAITING",
  }).sort({ tokenNumber: -1 });

  if (!latestWaitingEntry) {
    throw new ApiError(400, "There are no waiting customers to remove.");
  }

  await Queue.deleteOne({ _id: latestWaitingEntry._id });
  const summary = await getQueueSummary(salon._id);
  await logQueueActivity({
    salonId: salon._id,
    barberName: normalizedBarberName,
    actionType: "DECREASE_WAITING",
    count: 1,
    waitingCountAfterAction: summary.waitingCount,
    shopStatus: salon.status,
  });

  sendSuccess(res, 200, "Waiting count decreased successfully.", {
    removedQueueEntryId: latestWaitingEntry._id,
    summary,
  });
});

const getQueueActivityHistory = asyncHandler(async (req, res) => {
  const salon = await getOwnerSalon(req.user._id);
  const activities = await QueueActivity.find({ salonId: salon._id })
    .sort({ createdAt: -1 })
    .limit(100);

  sendSuccess(res, 200, "Queue activity fetched successfully.", {
    activities,
  });
});

module.exports = {
  addCustomerToQueue,
  getCurrentQueue,
  startService,
  completeService,
  addWalkInsToQueue,
  removeLatestWaitingCustomer,
  getQueueActivityHistory,
};
