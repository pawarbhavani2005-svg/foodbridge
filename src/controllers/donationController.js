const Donation = require("../models/Donation");

const units = ["servings", "kg", "boxes", "items"];

function isValidFutureDate(value) {
  const date = new Date(value);
  return !Number.isNaN(date.getTime()) && date.getTime() > Date.now();
}

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

async function createDonation(req, res, next) {
  const { title, description = "", quantity, unit, city, pickupAddress, expiresAt } = req.body || {};
  const numericQuantity = Number(quantity);
  if (
    typeof title !== "string" ||
    !title.trim() ||
    title.trim().length > 120 ||
    typeof description !== "string" ||
    description.length > 1000 ||
    !Number.isFinite(numericQuantity) ||
    numericQuantity < 0.1 ||
    !units.includes(unit) ||
    typeof city !== "string" ||
    !city.trim() ||
    city.trim().length > 100 ||
    typeof pickupAddress !== "string" ||
    !pickupAddress.trim() ||
    pickupAddress.trim().length > 250 ||
    !isValidFutureDate(expiresAt)
  ) {
    return res.status(400).json({
      message: "Provide valid food details, quantity, city, pickup address, and a future expiry time"
    });
  }

  try {
    const donation = await Donation.create({
      donor: req.user.id,
      title: title.trim(),
      description: description.trim(),
      quantity: numericQuantity,
      unit,
      city: city.trim(),
      pickupAddress: pickupAddress.trim(),
      expiresAt: new Date(expiresAt)
    });
    return res.status(201).json({ donation });
  } catch (error) {
    return next(error);
  }
}

async function searchDonations(req, res, next) {
  try {
    const city = typeof req.query.city === "string" && req.query.city.trim()
      ? req.query.city.trim()
      : req.user.role === "ngo" ? req.user.city : "";
    if (!city) {
      return res.status(400).json({ message: "City is required to search donations" });
    }
    const donations = await Donation.find({
      city: { $regex: `^${escapeRegex(city)}$`, $options: "i" },
      status: "available",
      expiresAt: { $gt: new Date() }
    })
      .populate("donor", "name")
      .sort({ expiresAt: 1 })
      .limit(100);
    return res.json({ donations });
  } catch (error) {
    return next(error);
  }
}

async function listMine(req, res, next) {
  try {
    const filter = req.user.role === "donor"
      ? { donor: req.user.id }
      : { claimedBy: req.user.id };
    const donations = await Donation.find(filter)
      .populate("donor", "name city")
      .populate("claimedBy", "name")
      .sort({ createdAt: -1 })
      .limit(100);

    const now = new Date();
    const expiredIds = donations
      .filter((donation) => donation.status === "available" && donation.expiresAt <= now)
      .map((donation) => donation.id);
    if (expiredIds.length) {
      await Donation.updateMany(
        { _id: { $in: expiredIds }, status: "available", expiresAt: { $lte: now } },
        { $set: { status: "expired" } }
      );
      donations.forEach((donation) => {
        if (expiredIds.includes(donation.id)) donation.status = "expired";
      });
    }
    return res.json({ donations });
  } catch (error) {
    return next(error);
  }
}

async function claimDonation(req, res, next) {
  try {
    const donation = await Donation.findOneAndUpdate(
      { _id: req.params.id, status: "available", expiresAt: { $gt: new Date() } },
      { $set: { status: "claimed", claimedBy: req.user.id } },
      { new: true, runValidators: true }
    ).populate("donor", "name");
    if (!donation) {
      return res.status(409).json({ message: "This donation is no longer available" });
    }
    return res.json({ donation });
  } catch (error) {
    if (error.name === "CastError") {
      return res.status(404).json({ message: "Donation not found" });
    }
    return next(error);
  }
}

async function updateDonationStatus(req, res, next) {
  const { status } = req.body || {};
  if (!["completed", "cancelled"].includes(status)) {
    return res.status(400).json({ message: "Status must be completed or cancelled" });
  }
  if ((status === "completed" && req.user.role !== "ngo") ||
      (status === "cancelled" && req.user.role !== "donor")) {
    return res.status(403).json({ message: "Your role cannot perform this status update" });
  }

  try {
    const filter = status === "completed"
      ? { _id: req.params.id, claimedBy: req.user.id, status: "claimed" }
      : { _id: req.params.id, donor: req.user.id, status: "available", expiresAt: { $gt: new Date() } };
    const donation = await Donation.findOneAndUpdate(
      filter,
      { $set: { status } },
      { new: true, runValidators: true }
    );
    if (!donation) {
      return res.status(409).json({ message: "This donation cannot be updated by your account" });
    }
    return res.json({ donation });
  } catch (error) {
    if (error.name === "CastError") {
      return res.status(404).json({ message: "Donation not found" });
    }
    return next(error);
  }
}

module.exports = { claimDonation, createDonation, listMine, searchDonations, updateDonationStatus };
