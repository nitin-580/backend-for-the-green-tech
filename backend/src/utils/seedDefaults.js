const MarketplaceListing = require("../models/MarketplaceListing");

const defaultRewards = [
  {
    title: "Amazon Voucher",
    pointsRequired: 500,
    type: "REWARD"
  },
  {
    title: "Metro Recharge Coupon",
    pointsRequired: 300,
    type: "REWARD"
  },
  {
    title: "Refurbished Laptop Listing",
    pointsRequired: 1200,
    type: "DEVICE"
  }
];

const seedDefaults = async () => {
  const count = await MarketplaceListing.countDocuments();

  if (count === 0) {
    await MarketplaceListing.insertMany(defaultRewards);
  }
};

module.exports = seedDefaults;
