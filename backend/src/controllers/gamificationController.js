const Gamification = require("../models/Gamification");
const User = require("../models/User");
const createError = require("../utils/createError");

const getLeaderboard = async (req, res, next) => {
  try {
    const userIds = await User.find({ role: "USER" }).distinct("_id");
    const leaderboard = await Gamification.find({ userId: { $in: userIds } })
      .sort({ score: -1 })
      .populate({
        path: "userId",
        select: "name email role"
      });

    const data = leaderboard
      .filter((entry) => entry.userId && entry.userId.role === "USER")
      .map((entry, index) => ({
        id: entry._id,
        rank: index + 1,
        name: entry.userId ? entry.userId.name : "Unknown User",
        email: entry.userId ? entry.userId.email : "",
        role: entry.userId ? entry.userId.role : "",
        score: entry.score,
        points: entry.score
      }));

    return res.json({
      success: true,
      data
    });
  } catch (error) {
    return next(error);
  }
};

const getImpact = async (req, res, next) => {
  try {
    const userIds = await User.find({ role: "USER" }).distinct("_id");
    const [entries, currentUser, user] = await Promise.all([
      Gamification.find({ userId: { $in: userIds } }),
      Gamification.findOne({ userId: req.user.id }),
      User.findById(req.user.id).select("wallet")
    ]);

    const totalScore = entries.reduce((sum, item) => sum + item.score, 0);
    const totalEcoImpact = entries.reduce((sum, item) => sum + item.ecoImpact, 0);

    return res.json({
      success: true,
      data: {
        totalScore,
        totalEcoImpact,
        participants: entries.length,
        myScore: currentUser ? currentUser.score : 0,
        myEcoImpact: currentUser ? currentUser.ecoImpact : 0,
        wallet: user ? user.wallet : 0
      }
    });
  } catch (error) {
    return next(error);
  }
};

const updateScore = async (req, res, next) => {
  try {
    const { points, ecoImpact } = req.body;

    if (points === undefined) {
      return next(createError("points is required", 400));
    }

    const entry = await Gamification.findOneAndUpdate(
      { userId: req.user.id },
      {
        $inc: {
          score: Number(points) || 0,
          ecoImpact: Number(ecoImpact !== undefined ? ecoImpact : Math.max(1, Math.floor((Number(points) || 0) / 10)))
        }
      },
      {
        new: true,
        upsert: true,
        setDefaultsOnInsert: true
      }
    );

    return res.json({
      success: true,
      data: entry
    });
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  getLeaderboard,
  getImpact,
  updateScore
};
