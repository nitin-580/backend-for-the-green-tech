const crypto = require("crypto");
const BlockchainEvent = require("../models/BlockchainEvent");

const hashValue = (value) => crypto.createHash("sha256").update(String(value || "")).digest("hex");

const getImeiHash = (device) => {
  const lineItems = Array.isArray(device?.ocrData?.line_items) ? device.ocrData.line_items : [];
  const imeis = lineItems.flatMap((item) => (Array.isArray(item.imei_numbers) ? item.imei_numbers : []));
  return hashValue(imeis.join("|") || device?._id || device?.id || "device");
};

const buildPayload = ({ device, actor, extra }) => ({
  device_id: `DEV-${device?._id || device?.id || "UNKNOWN"}`,
  imei_hash: getImeiHash(device),
  device_category: String(device?.category || "device").toLowerCase(),
  brand: device?.brand || "",
  model: device?.model || "",
  self_reported_grade: device?.condition || "",
  collection_mode: String(device?.collectionMode || "pickup").toLowerCase(),
  processing_track: device?.processingTrack || "",
  submission_timestamp: device?.createdAt || new Date().toISOString(),
  user_id_hash: hashValue(device?.userId?._id || device?.userId || actor?.id || "user"),
  ...extra
});

const queueBlockchainEvent = ({ eventType, device, actor = null, extra = {} }) => {
  setTimeout(async () => {
    const baseUrl = process.env.BLOCKCHAIN_API_URL || "https://observations-east-smile-plain.trycloudflare.com/api/v1/events";
    const endpoint = `${baseUrl.replace(/\/$/, "")}/${eventType}`;
    const payload = buildPayload({ device, actor, extra });

    try {
      const response = await fetch(endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-Actor-Key": process.env.BLOCKCHAIN_ACTOR_KEY || "B123"
        },
        body: JSON.stringify(payload)
      });

      const result = await response.json();

      await BlockchainEvent.create({
        deviceId: device?._id || null,
        actorId: actor?.id || null,
        actorRole: actor?.role || "",
        eventType,
        endpoint,
        blockchainStatus: result.blockchain_status || (response.ok ? "QUEUED" : "FAILED"),
        externalId: result.id || "",
        payload,
        response: result,
        error: response.ok ? "" : result.message || "Blockchain logging failed"
      });
    } catch (error) {
      await BlockchainEvent.create({
        deviceId: device?._id || null,
        actorId: actor?.id || null,
        actorRole: actor?.role || "",
        eventType,
        endpoint,
        blockchainStatus: "FAILED",
        externalId: "",
        payload,
        response: {},
        error: error.message || "Blockchain logging failed"
      });
    }
  }, 0);
};

module.exports = {
  hashValue,
  queueBlockchainEvent
};
