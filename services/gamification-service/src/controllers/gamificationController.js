const { createClient } = require('redis');
const User = require('../../models/User'); // Import shared logic or assume data sync

let redisClient;
(async () => {
    redisClient = createClient({ url: process.env.REDIS_URL || 'redis://redis:6379' });
    redisClient.on('error', err => console.error('Redis Client Error', err));
    await redisClient.connect();
})();

const getLeaderboard = async (req, res) => {
  try {
    const leaderboard = await redisClient.zRangeWithScores('leaderboard', 0, 9, { REV: true });
    res.json(leaderboard);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const updateScore = async (req, res) => {
  try {
    const { userId, score } = req.body;
    await redisClient.zAdd('leaderboard', { score: score, value: userId });
    res.json({ message: 'Score updated' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getImpactStats = async (req, res) => {
  try {
    const userId = req.user.id;
    // Mock user impact data retrieval
    res.json({
        carbonSaved: 12.5, // kg
        energySaved: 45, // kWh
        wasteReduced: 3, // devices
        rank: "Gold"
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { getLeaderboard, updateScore, getImpactStats };
