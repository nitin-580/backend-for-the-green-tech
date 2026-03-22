const getCurrentQuarter = () => {
  const now = new Date();
  const quarter = Math.floor(now.getMonth() / 3) + 1;
  return `Q${quarter}-${now.getFullYear()}`;
};

const buildApiPayload = (producerName, reportingPeriod, devices) => ({
  producer_name: producerName,
  reporting_period: reportingPeriod,
  devices: devices.map((device) => ({
    device_id: `DEV-${device._id}`,
    model: device.model,
    brand: device.brand,
    collection_state: device.city || device.location || "Unknown"
  }))
});

const normalizeApiReport = (report) => ({
  summary: report.summary || {},
  devices: Array.isArray(report.devices) ? report.devices : []
});

const generateAdminReport = async (devices) => {
  const producerName = process.env.ADMIN_REPORT_PRODUCER_NAME || "Device Punar.io";
  const reportingPeriod = process.env.ADMIN_REPORT_PERIOD || getCurrentQuarter();
  const reportDevices = devices.filter((device) =>
    ["REVIEW_REQUIRED", "SUBMITTED", "ACCEPTED", "PICKED_UP", "VERIFIED", "MARKETPLACE", "RECYCLED", "REJECTED"].includes(device.status)
  );

  if (!reportDevices.length) {
    return {
      summary: {},
      devices: []
    };
  }

  const payload = buildApiPayload(producerName, reportingPeriod, reportDevices);
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 8000);

  try {
    const response = await fetch(process.env.ADMIN_REPORT_API_URL || "https://railway-right-formation-byte.trycloudflare.com/api/analyze/batch", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(payload),
      signal: controller.signal
    });

    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.message || "Report API request failed");
    }

    return normalizeApiReport(result);
  } catch (error) {
    throw new Error(error.message || "Report API request failed");
  } finally {
    clearTimeout(timeoutId);
  }
};

module.exports = {
  generateAdminReport
};
