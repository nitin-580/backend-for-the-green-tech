const MarketplaceListing = require("../models/MarketplaceListing");
const User = require("../models/User");
const createError = require("../utils/createError");
const serializeDevice = require("../utils/serializeDevice");

const getListings = async (req, res, next) => {
  try {
    const listings = await MarketplaceListing.find({ type: "DEVICE", status: "ACTIVE" })
      .sort({ createdAt: -1 })
      .populate("deviceId")
      .populate("createdBy", "name role");

    return res.json({
      success: true,
      data: listings.map((listing) => {
        const serializedDevice = listing.deviceId ? serializeDevice(listing.deviceId, req) : null;

        return {
          ...listing.toObject(),
          points: listing.pointsRequired,
          price: listing.price || listing.pointsRequired,
          sellerName: listing.createdBy ? listing.createdBy.name : "",
          sellerRole: listing.createdBy ? listing.createdBy.role : "",
          device: serializedDevice,
          brand: serializedDevice ? serializedDevice.brand : "",
          model: serializedDevice ? serializedDevice.model : "",
          category: serializedDevice ? serializedDevice.category : "",
          condition: serializedDevice ? serializedDevice.condition : "",
          vendorName: serializedDevice ? serializedDevice.vendorName : "",
          location: serializedDevice ? serializedDevice.location : "",
          city: serializedDevice ? serializedDevice.city : "",
          deviceImageUrl: serializedDevice ? serializedDevice.deviceImageUrl : "",
          purchaseProofUrl: serializedDevice ? serializedDevice.purchaseProofUrl : "",
          reportedIssues: serializedDevice ? serializedDevice.reportedIssues || [] : []
        };
      })
    });
  } catch (error) {
    return next(error);
  }
};

const getRewards = async (req, res, next) => {
  try {
    const rewards = await MarketplaceListing.find({ type: "REWARD", status: "ACTIVE" }).sort({ createdAt: -1 });

    return res.json({
      success: true,
      data: rewards.map((reward) => ({
        ...reward.toObject(),
        points: reward.pointsRequired
      }))
    });
  } catch (error) {
    return next(error);
  }
};

const redeemReward = async (req, res, next) => {
  try {
    const { rewardId } = req.body;

    if (!rewardId) {
      return next(createError("rewardId is required", 400));
    }

    const [reward, user] = await Promise.all([
      MarketplaceListing.findById(rewardId),
      User.findById(req.user.id)
    ]);

    if (!reward || reward.type !== "REWARD") {
      return next(createError("Reward not found", 404));
    }

    if (!user) {
      return next(createError("User not found", 404));
    }

    if (user.wallet < reward.pointsRequired) {
      return next(createError("Insufficient wallet balance", 400));
    }

    user.wallet -= reward.pointsRequired;
    await user.save();
    reward.status = "REDEEMED";
    await reward.save();

    return res.json({
      success: true,
      data: {
        reward,
        wallet: user.wallet
      }
    });
  } catch (error) {
    return next(error);
  }
};

const createListing = async (req, res, next) => {
  try {
    const { title, description, pointsRequired, price, points, type } = req.body;

    if (!title) {
      return next(createError("title is required", 400));
    }

    const listing = await MarketplaceListing.create({
      title,
      description: description || "",
      pointsRequired: Number(pointsRequired !== undefined ? pointsRequired : price !== undefined ? price : points) || 0,
      price: Number(price !== undefined ? price : pointsRequired !== undefined ? pointsRequired : points) || 0,
      createdBy: req.user.id,
      type: type === "REWARD" ? "REWARD" : "DEVICE"
    });

    return res.status(201).json({
      success: true,
      data: {
        ...listing.toObject(),
        points: listing.pointsRequired,
        price: listing.price || listing.pointsRequired
      }
    });
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  getListings,
  getRewards,
  redeemReward,
  createListing
};
