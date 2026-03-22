const serializeDevice = (device, req) => {
  const item = device.toObject ? device.toObject() : { ...device };
  const baseUrl = `${req.protocol}://${req.get("host")}`;

  return {
    ...item,
    id: item._id,
    deviceImageUrl: item.deviceImagePath ? `${baseUrl}${item.deviceImagePath}` : "",
    purchaseProofUrl: item.purchaseProofPath ? `${baseUrl}${item.purchaseProofPath}` : ""
  };
};

module.exports = serializeDevice;
