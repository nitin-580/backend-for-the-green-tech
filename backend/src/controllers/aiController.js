const estimateDevice = async (req, res, next) => {
  try {
    const { brand, model, condition } = req.body;
    const normalizedCondition = String(condition || "GOOD").toUpperCase();
    const conditionMultiplier = {
      EXCELLENT: 1.3,
      GOOD: 1,
      FAIR: 0.75,
      DAMAGED: 0.45
    };

    const baseValue = 250;
    const estimatedPrice = Math.round(baseValue * (conditionMultiplier[normalizedCondition] || 1));

    return res.json({
      success: true,
      data: {
        brand: brand || "Unknown",
        model: model || "Unknown",
        condition: normalizedCondition,
        estimatedPrice,
        recommendedReward: Math.round(estimatedPrice * 0.8)
      }
    });
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  estimateDevice
};
