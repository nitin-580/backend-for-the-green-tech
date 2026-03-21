const User = require('../models/User'); // Reusing model logic or assuming shared DB

const getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('-password');
    res.json(user);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const updateProfile = async (req, res) => {
  try {
    const { name, phone, address, creditCards } = req.body;
    const user = await User.findByIdAndUpdate(
      req.user.id,
      { name, phone, address, creditCards },
      { new: true }
    ).select('-password');
    res.json(user);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getWallet = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('reCoinsBalance tier');
    res.json({ balance: user.reCoinsBalance, tier: user.tier });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { getProfile, updateProfile, getWallet };
