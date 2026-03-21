const Listing = require('../models/Listing');

const getListings = async (req, res) => {
  try {
    const listings = await Listing.find({ status: 'AVAILABLE' });
    res.json(listings);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const redeemReCoins = async (req, res) => {
  try {
    const { rewardType, amount } = req.body;
    // Logic to verify balance via user-rewards-service and process redemption
    console.log(`User ${req.user.id} redeeming ${amount} ReCoins for ${rewardType}`);
    
    res.json({ 
        message: 'Redemption successful', 
        redemptionId: 'RED-' + Math.random().toString(36).substr(2, 9).toUpperCase() 
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const createListing = async (req, res) => {
  try {
    const { deviceId, title, description, priceReCoins, condition, images } = req.body;
    const listing = new Listing({
      deviceId,
      title,
      description,
      priceReCoins,
      condition,
      images,
      sellerId: req.user.id
    });
    await listing.save();
    res.status(201).json(listing);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { getListings, redeemReCoins, createListing };
