const issueReward = async ({ cardToken, amount, referenceId }) => {
  const response = await fetch(process.env.REWARD_API_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      card_token: cardToken,
      amount,
      merchant_id: process.env.REWARD_MERCHANT_ID,
      reference_id: referenceId
    })
  });

  const result = await response.json();

  if (!response.ok) {
    throw new Error(result.message || "Reward issuance failed");
  }

  if (!result.success) {
    throw new Error(result.message || "Reward issuance failed");
  }

  return result;
};

module.exports = {
  issueReward
};
