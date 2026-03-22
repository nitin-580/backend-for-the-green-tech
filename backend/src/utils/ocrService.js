const fs = require("fs/promises");
const path = require("path");

const normalizeChecksText = (checks) =>
  (Array.isArray(checks) ? checks : []).map((item) => JSON.stringify(item).toLowerCase()).join(" ");

const normalizeText = (value) =>
  String(value || "")
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();

const evaluateNameMatch = (ocrPayload, declaredOwnerName = "") => {
  const normalizedDeclared = normalizeText(declaredOwnerName);
  const ownerTokens = normalizedDeclared.split(" ").filter((token) => token.length > 2);
  const consumerName = normalizeText(ocrPayload?.data?.consumer_name);
  const dataText = normalizeText(JSON.stringify(ocrPayload?.data || {}));
  const matchedTokens = ownerTokens.filter((token) => consumerName.includes(token) || dataText.includes(token));

  if (!ownerTokens.length) {
    return {
      status: "UNCONFIRMED",
      matched: false,
      extractedName: ocrPayload?.data?.consumer_name || "",
      matchedTokens: [],
      reason: "Declared owner name is missing"
    };
  }

  if (normalizedDeclared && consumerName && (consumerName.includes(normalizedDeclared) || matchedTokens.length === ownerTokens.length)) {
    return {
      status: "MATCHED",
      matched: true,
      extractedName: ocrPayload?.data?.consumer_name || "",
      matchedTokens,
      reason: "Extracted bill text matches the declared owner name"
    };
  }

  return {
    status: "MISMATCH",
    matched: false,
    extractedName: ocrPayload?.data?.consumer_name || "",
    matchedTokens,
    reason: "Extracted bill text does not match the declared owner name"
  };
};

const evaluateOcrDecision = (ocrPayload, declaredOwnerName = "") => {
  const checksText = normalizeChecksText(ocrPayload.checks);
  const needsManualReview = Boolean(ocrPayload.needs_manual_review);
  const reviewReasons = Array.isArray(ocrPayload.review_reasons) ? ocrPayload.review_reasons : [];
  const nameCheck = evaluateNameMatch(ocrPayload, declaredOwnerName);
  const explicitNamePass = checksText.includes("name") && (checksText.includes("pass") || checksText.includes("match"));
  const explicitNameFail = checksText.includes("name") && (checksText.includes("fail") || checksText.includes("mismatch"));

  if (explicitNameFail || nameCheck.status === "MISMATCH") {
    return {
      ocrValidated: false,
      ocrStatus: "REVIEW_REQUIRED",
      needsManualReview: true,
      reviewReasons: reviewReasons.length ? reviewReasons : [nameCheck.reason || "Name validation failed"],
      nameCheck
    };
  }

  if (explicitNamePass || nameCheck.status === "MATCHED") {
    return {
      ocrValidated: true,
      ocrStatus: "VALIDATED",
      needsManualReview,
      reviewReasons,
      nameCheck
    };
  }

  return {
    ocrValidated: false,
    ocrStatus: "REVIEW_REQUIRED",
    needsManualReview: true,
    reviewReasons: reviewReasons.length ? reviewReasons : [nameCheck.reason || "Manual review required"],
    nameCheck
  };
};

const runOcrValidation = async ({ purchaseProofPath, declaredOwnerName, declaredCollectionMode, declaredTrack }) => {
  const fileBuffer = purchaseProofPath ? await fs.readFile(purchaseProofPath) : Buffer.from("");
  const fileName = purchaseProofPath ? path.basename(purchaseProofPath) : "bill.jpg";
  const form = new FormData();
  form.append("image", new Blob([fileBuffer]), fileName);
  form.append("collection_mode", declaredCollectionMode);
  form.append("processing_track", declaredTrack);
  const baseUrl = process.env.OCR_API_URL || "https://earlier-anytime-assume-wearing.trycloudflare.com";
  const endpoint = baseUrl.includes("/v1/process-bill") ? baseUrl : `${baseUrl.replace(/\/$/, "")}/v1/process-bill`;

  const response = await fetch(endpoint, {
    method: "POST",
    body: form
  });

  const result = await response.json();

  if (!response.ok) {
    throw new Error(result.message || "OCR validation failed");
  }

  return {
    raw: result,
    decision: evaluateOcrDecision(result, declaredOwnerName)
  };
};

module.exports = {
  evaluateNameMatch,
  runOcrValidation
};
