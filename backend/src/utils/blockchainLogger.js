const crypto = require("crypto");
const fs = require("fs/promises");
const path = require("path");

const LEDGER_DIR = path.join(__dirname, "../../logs");
const LEDGER_FILE = path.join(LEDGER_DIR, "blockchain-ledger.jsonl");

const hashValue = (value) => crypto.createHash("sha256").update(String(value || "")).digest("hex");

const sortObject = (value) => {
  if (Array.isArray(value)) {
    return value.map(sortObject);
  }

  if (value && typeof value === "object" && !(value instanceof Date)) {
    return Object.keys(value)
      .sort()
      .reduce((acc, key) => {
        acc[key] = sortObject(value[key]);
        return acc;
      }, {});
  }

  return value;
};

const stableStringify = (value) => JSON.stringify(sortObject(value));

const ensureLedgerFile = async () => {
  await fs.mkdir(LEDGER_DIR, { recursive: true });

  try {
    await fs.access(LEDGER_FILE);
  } catch (error) {
    await fs.writeFile(LEDGER_FILE, "", "utf8");
  }
};

const readLedgerLines = async () => {
  await ensureLedgerFile();
  const content = await fs.readFile(LEDGER_FILE, "utf8");
  return content
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);
};

const parseLedgerEntries = async () => {
  const lines = await readLedgerLines();
  return lines.map((line) => JSON.parse(line));
};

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

const appendLedgerEntry = async ({ eventType, device, actor = null, extra = {} }) => {
  const payload = buildPayload({ device, actor, extra });
  const entries = await parseLedgerEntries();
  const previousEntry = entries[entries.length - 1] || null;
  const createdAt = new Date().toISOString();
  const record = {
    index: previousEntry ? previousEntry.index + 1 : 1,
    previousHash: previousEntry ? previousEntry.entryHash : "GENESIS",
    entryHash: "",
    eventType,
    blockchainStatus: "APPENDED",
    deviceId: String(device?._id || device?.id || ""),
    actorId: actor?.id ? String(actor.id) : "",
    actorRole: actor?.role || "",
    payload,
    createdAt
  };

  record.entryHash = hashValue(stableStringify({
    index: record.index,
    previousHash: record.previousHash,
    eventType: record.eventType,
    blockchainStatus: record.blockchainStatus,
    deviceId: record.deviceId,
    actorId: record.actorId,
    actorRole: record.actorRole,
    payload: record.payload,
    createdAt: record.createdAt
  }));

  await fs.appendFile(LEDGER_FILE, `${JSON.stringify(record)}\n`, "utf8");
  return record;
};

const getBlockchainEvents = async ({ deviceId = "", limit = 200 } = {}) => {
  const entries = await parseLedgerEntries();
  const filteredEntries = deviceId
    ? entries.filter((entry) => entry.deviceId === String(deviceId) || entry.payload?.device_id === String(deviceId))
    : entries;

  return filteredEntries.slice(-Math.max(Number(limit) || 200, 1));
};

const getLedgerStatus = async () => {
  const entries = await parseLedgerEntries();
  let previousHash = "GENESIS";
  let isValid = true;

  for (const entry of entries) {
    const expectedHash = hashValue(stableStringify({
      index: entry.index,
      previousHash: entry.previousHash,
      eventType: entry.eventType,
      blockchainStatus: entry.blockchainStatus,
      deviceId: entry.deviceId,
      actorId: entry.actorId,
      actorRole: entry.actorRole,
      payload: entry.payload,
      createdAt: entry.createdAt
    }));

    if (entry.previousHash !== previousHash || entry.entryHash !== expectedHash) {
      isValid = false;
      break;
    }

    previousHash = entry.entryHash;
  }

  return {
    ledgerFile: LEDGER_FILE,
    totalEntries: entries.length,
    latestHash: entries.length ? entries[entries.length - 1].entryHash : "GENESIS",
    isValid
  };
};

const queueBlockchainEvent = ({ eventType, device, actor = null, extra = {} }) => {
  setTimeout(async () => {
    try {
      await appendLedgerEntry({ eventType, device, actor, extra });
    } catch (error) {
      console.error("Append-only blockchain log failed", error.message);
    }
  }, 0);
};

module.exports = {
  LEDGER_FILE,
  getBlockchainEvents,
  getLedgerStatus,
  hashValue,
  queueBlockchainEvent
};
