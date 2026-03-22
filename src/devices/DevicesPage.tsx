import { FormEvent, useEffect, useState } from "react";
import { API_BASE_URL } from "../app/config";
import { extractArray, extractObject, formatCurrency, formatDate, formatNumber, getErrorMessage, labelize, pickString } from "../app/utils";
import { DeviceRow } from "../components/devices/DeviceRow";
import { AppShell } from "../components/shared/AppShell";
import { LoadingSpinner } from "../components/shared/LoadingSpinner";
import { PanelState } from "../components/shared/PanelState";
import { SectionHeader } from "../components/shared/SectionHeader";
import { StatusBadge } from "../components/shared/StatusBadge";

const issueOptions = ["PRISTINE", "WORKING", "SCREEN_DAMAGE", "BATTERY_MISSING", "NON_WORKING", "CRUSHED"];

export function DevicesPage() {
  const [devices, setDevices] = useState<Record<string, unknown>[]>([]);
  const [selectedDevice, setSelectedDevice] = useState<Record<string, unknown> | null>(null);
  const [brand, setBrand] = useState("");
  const [model, setModel] = useState("");
  const [category, setCategory] = useState("PHONE");
  const [condition, setCondition] = useState("GOOD");
  const [declaredOwnerName, setDeclaredOwnerName] = useState("");
  const [purchaseValue, setPurchaseValue] = useState("0");
  const [workingStatus, setWorkingStatus] = useState("WORKING");
  const [issues, setIssues] = useState("");
  const [reportedIssues, setReportedIssues] = useState<string[]>([]);
  const [city, setCity] = useState("");
  const [location, setLocation] = useState("");
  const [notes, setNotes] = useState("");
  const [deviceImage, setDeviceImage] = useState<File | null>(null);
  const [purchaseProof, setPurchaseProof] = useState<File | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [estimateLoading, setEstimateLoading] = useState(false);
  const [estimateResult, setEstimateResult] = useState<Record<string, unknown> | null>(null);
  const [busyId, setBusyId] = useState("");
  const [inspectId, setInspectId] = useState("");
  const [nameCheckLoading, setNameCheckLoading] = useState(false);
  const [reportLoading, setReportLoading] = useState(false);
  const [nameCheckResult, setNameCheckResult] = useState<Record<string, unknown> | null>(null);
  const [deviceReport, setDeviceReport] = useState<Record<string, unknown> | null>(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const loadDevices = async () => {
    setLoading(true);
    setError("");

    try {
      const token = localStorage.getItem("token");
      const response = await fetch(`${API_BASE_URL}/devices`, {
        headers: {
          Authorization: `Bearer ${token || ""}`
        }
      });

      const payload = await response.json();

      if (!response.ok) {
        throw new Error((payload as { message?: string }).message || "Failed to load devices.");
      }

      setDevices(extractArray(payload) as Record<string, unknown>[]);
    } catch (loadError) {
      setError(getErrorMessage(loadError));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadDevices();
  }, []);

  const handleCreateDevice = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitting(true);
    setError("");
    setSuccess("");

    try {
      const token = localStorage.getItem("token");
      const formData = new FormData();
      formData.append("brand", brand);
      formData.append("model", model);
      formData.append("category", category);
      formData.append("condition", condition);
      formData.append("declaredOwnerName", declaredOwnerName);
      formData.append("purchaseValue", purchaseValue);
      formData.append("workingStatus", workingStatus);
      formData.append("issues", issues);
      formData.append("reportedIssues", JSON.stringify(reportedIssues));
      formData.append("city", city);
      formData.append("location", location);
      formData.append("notes", notes);
      if (deviceImage) {
        formData.append("deviceImage", deviceImage);
      }
      if (purchaseProof) {
        formData.append("purchaseProof", purchaseProof);
      }

      const response = await fetch(`${API_BASE_URL}/devices`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token || ""}`
        },
        body: formData
      });

      const payload = await response.json();

      if (!response.ok) {
        throw new Error((payload as { message?: string }).message || "Failed to create device.");
      }

      setSuccess("Device submitted successfully.");
      setBrand("");
      setModel("");
      setCategory("PHONE");
      setCondition("GOOD");
      setDeclaredOwnerName("");
      setPurchaseValue("0");
      setWorkingStatus("WORKING");
      setIssues("");
      setReportedIssues([]);
      setCity("");
      setLocation("");
      setNotes("");
      setDeviceImage(null);
      setPurchaseProof(null);
      setSelectedDevice(extractObject<Record<string, unknown>>(payload));
      await loadDevices();
    } catch (submitError) {
      setError(getErrorMessage(submitError));
    } finally {
      setSubmitting(false);
    }
  };

  const toggleReportedIssue = (issue: string) => {
    setReportedIssues((current) =>
      current.includes(issue) ? current.filter((item) => item !== issue) : [...current, issue]
    );
  };

  const handleEstimate = async () => {
    setEstimateLoading(true);
    setError("");
    setSuccess("");

    try {
      const token = localStorage.getItem("token");
      const response = await fetch(`${API_BASE_URL}/ai/estimate-device`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token || ""}`
        },
        body: JSON.stringify({
          brand,
          model,
          category,
          condition,
          notes
        })
      });

      const payload = await response.json();

      if (!response.ok) {
        throw new Error((payload as { message?: string }).message || "AI estimate failed.");
      }

      setEstimateResult(extractObject<Record<string, unknown>>(payload));
      setSuccess("AI estimate generated.");
    } catch (estimateError) {
      setError(getErrorMessage(estimateError));
    } finally {
      setEstimateLoading(false);
    }
  };

  const handleInspectDevice = async (deviceId: string) => {
    setInspectId(deviceId);
    setError("");

    try {
      const token = localStorage.getItem("token");
      const response = await fetch(`${API_BASE_URL}/devices/${deviceId}`, {
        headers: {
          Authorization: `Bearer ${token || ""}`
        }
      });

      const payload = await response.json();

      if (!response.ok) {
        throw new Error((payload as { message?: string }).message || "Failed to fetch device detail.");
      }

      setSelectedDevice(extractObject<Record<string, unknown>>(payload));
      setNameCheckResult(null);
      setDeviceReport(null);
    } catch (inspectError) {
      setError(getErrorMessage(inspectError));
    } finally {
      setInspectId("");
    }
  };

  const handleNameCheck = async (deviceId: string) => {
    setNameCheckLoading(true);
    setError("");

    try {
      const token = localStorage.getItem("token");
      const response = await fetch(`${API_BASE_URL}/devices/${deviceId}/name-check`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token || ""}`
        }
      });

      const payload = await response.json();

      if (!response.ok) {
        throw new Error((payload as { message?: string }).message || "Failed to check OCR name match.");
      }

      setNameCheckResult(extractObject<Record<string, unknown>>(payload));
      await handleInspectDevice(deviceId);
    } catch (nameCheckError) {
      setError(getErrorMessage(nameCheckError));
    } finally {
      setNameCheckLoading(false);
    }
  };

  const handleLoadReport = async (deviceId: string) => {
    setReportLoading(true);
    setError("");

    try {
      const token = localStorage.getItem("token");
      const response = await fetch(`${API_BASE_URL}/devices/${deviceId}/report`, {
        headers: {
          Authorization: `Bearer ${token || ""}`
        }
      });

      const payload = await response.json();

      if (!response.ok) {
        throw new Error((payload as { message?: string }).message || "Failed to load device report.");
      }

      setDeviceReport(extractObject<Record<string, unknown>>(payload));
    } catch (reportError) {
      setError(getErrorMessage(reportError));
    } finally {
      setReportLoading(false);
    }
  };

  const handleStatusUpdate = async (deviceId: string, status: string) => {
    setBusyId(deviceId);
    setError("");
    setSuccess("");

    try {
      const token = localStorage.getItem("token");
      const response = await fetch(`${API_BASE_URL}/devices/${deviceId}/status`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token || ""}`
        },
        body: JSON.stringify({ status })
      });

      const payload = await response.json();

      if (!response.ok) {
        throw new Error((payload as { message?: string }).message || "Failed to update device status.");
      }

      setSuccess(`Device ${deviceId} updated to ${status}.`);
      await loadDevices();
      if (selectedDevice && pickString(selectedDevice.id, selectedDevice._id) === deviceId) {
        await handleInspectDevice(deviceId);
      }
    } catch (updateError) {
      setError(getErrorMessage(updateError));
    } finally {
      setBusyId("");
    }
  };

  return (
    <AppShell
      title="Devices"
      subtitle="Submission, OCR checks, and verification reports."
      actions={
        <button className="secondary-button" onClick={() => void loadDevices()} disabled={loading}>
          {loading ? <LoadingSpinner small label="Refreshing devices" /> : null}
          {loading ? "Refreshing" : "Refresh"}
        </button>
      }
    >
      <>
        {error ? <div className="message error">{error}</div> : null}
        {success ? <div className="message success">{success}</div> : null}

        <div className="device-layout">
          <section className="form-card">
            <SectionHeader title="Submit Device" description="Creates a new device record with `POST /api/devices`." />
            <form className="card-stack" onSubmit={handleCreateDevice}>
              <div className="field-grid two">
                <div className="field">
                  <label htmlFor="brand">Brand</label>
                  <input id="brand" value={brand} onChange={(event) => setBrand(event.target.value)} required />
                </div>
                <div className="field">
                  <label htmlFor="model">Model</label>
                  <input id="model" value={model} onChange={(event) => setModel(event.target.value)} required />
                </div>
              </div>

              <div className="field-grid two">
                <div className="field">
                  <label htmlFor="owner-name">Owner Name</label>
                  <input id="owner-name" value={declaredOwnerName} onChange={(event) => setDeclaredOwnerName(event.target.value)} required />
                </div>
                <div className="field">
                  <label htmlFor="category">Category</label>
                  <select id="category" value={category} onChange={(event) => setCategory(event.target.value)}>
                    <option value="PHONE">PHONE</option>
                    <option value="LAPTOP">LAPTOP</option>
                    <option value="TABLET">TABLET</option>
                    <option value="ACCESSORY">ACCESSORY</option>
                  </select>
                </div>
                <div className="field">
                  <label htmlFor="condition">Condition</label>
                  <select id="condition" value={condition} onChange={(event) => setCondition(event.target.value)}>
                    <option value="GOOD">GOOD</option>
                    <option value="FAIR">FAIR</option>
                    <option value="DAMAGED">DAMAGED</option>
                  </select>
                </div>
              </div>

              <div className="field-grid two">
                <div className="field">
                  <label htmlFor="purchase-value">Purchase Value</label>
                  <input
                    id="purchase-value"
                    type="number"
                    min="0"
                    value={purchaseValue}
                    onChange={(event) => setPurchaseValue(event.target.value)}
                  />
                </div>
                <div className="field">
                  <label htmlFor="working-status">Working Status</label>
                  <select id="working-status" value={workingStatus} onChange={(event) => setWorkingStatus(event.target.value)}>
                    <option value="WORKING">WORKING</option>
                    <option value="HAS_ISSUES">HAS_ISSUES</option>
                    <option value="NOT_WORKING">NOT_WORKING</option>
                  </select>
                </div>
              </div>

              <div className="field-grid two">
                <div className="field">
                  <label htmlFor="city">City</label>
                  <input id="city" value={city} onChange={(event) => setCity(event.target.value)} />
                </div>
                <div className="field">
                  <label htmlFor="location">Pickup Area</label>
                  <input id="location" value={location} onChange={(event) => setLocation(event.target.value)} />
                </div>
              </div>

              <div className="field">
                <label htmlFor="issues">Issues</label>
                <textarea id="issues" value={issues} onChange={(event) => setIssues(event.target.value)} />
              </div>

              <div className="field">
                <label>User Checklist</label>
                <div className="checkbox-grid">
                  {issueOptions.map((option) => (
                    <label className="check-option" key={option}>
                      <input
                        type="checkbox"
                        checked={reportedIssues.includes(option)}
                        onChange={() => toggleReportedIssue(option)}
                      />
                      <span>{labelize(option)}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div className="field">
                <label htmlFor="notes">Notes</label>
                <textarea id="notes" value={notes} onChange={(event) => setNotes(event.target.value)} />
              </div>

              <div className="field-grid two">
                <div className="field">
                  <label htmlFor="device-image">Device Image</label>
                  <input
                    id="device-image"
                    type="file"
                    accept="image/*"
                    onChange={(event) => setDeviceImage(event.target.files?.[0] || null)}
                    required
                  />
                </div>
                <div className="field">
                  <label htmlFor="purchase-proof">Purchase Proof</label>
                  <input
                    id="purchase-proof"
                    type="file"
                    accept="image/*,.pdf"
                    onChange={(event) => setPurchaseProof(event.target.files?.[0] || null)}
                    required
                  />
                </div>
              </div>

                <div className="button-row">
                  <button className="primary-button" type="submit" disabled={submitting}>
                  {submitting ? <LoadingSpinner small label="Submitting device" /> : null}
                  {submitting ? "Submitting" : "Create Device"}
                  </button>
                  <button className="secondary-button" type="button" onClick={() => void handleEstimate()} disabled={estimateLoading}>
                  {estimateLoading ? <LoadingSpinner small label="Generating estimate" /> : null}
                  {estimateLoading ? "Estimating" : "Get AI Estimate"}
                  </button>
                </div>
            </form>

            {estimateResult ? (
              <div className="panel">
                <SectionHeader title="AI Estimate" description="Live response from `POST /api/ai/estimate-device`." />
                <div className="metric-list">
                  {Object.entries(estimateResult).map(([key, value]) => (
                    <div className="metric-item" key={key}>
                      <span>{labelize(key)}</span>
                      <strong>{typeof value === "object" ? JSON.stringify(value) : String(value)}</strong>
                    </div>
                  ))}
                </div>
              </div>
            ) : null}
          </section>

          <section className="table-card">
            <SectionHeader title="All Devices" description="Fetched from `GET /api/devices` with OCR status, proof links, and live lifecycle state." />

            {loading ? (
              <PanelState title="Loading devices" description="Waiting for the device registry from the backend." />
            ) : devices.length ? (
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>Brand</th>
                      <th>Model</th>
                      <th>Status</th>
                      <th>Category</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {devices.map((device) => (
                      <DeviceRow
                        key={pickString(device.id, device._id)}
                        device={device}
                        busyId={busyId}
                        inspectId={inspectId}
                        canUpdateStatus={false}
                        onInspect={handleInspectDevice}
                        onUpdateStatus={handleStatusUpdate}
                      />
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <PanelState title="No devices found" description="Submit a device to populate the registry." />
            )}

            {selectedDevice ? (
              <div className="panel">
                <SectionHeader title="Selected Device" description="Detail view loaded with `GET /api/devices/:id`." />
                <div className="inline-metrics">
                  <span className="metric-pill">
                    {pickString(selectedDevice.brand)} {pickString(selectedDevice.model)}
                  </span>
                  <StatusBadge status={pickString(selectedDevice.status)} />
                  <span className="metric-pill">OCR {pickString(selectedDevice.ocrStatus, "PENDING")}</span>
                  <span className="metric-pill">Name {pickString(selectedDevice.nameMatchStatus, "PENDING")}</span>
                  <span className="metric-pill">Reward {formatCurrency(selectedDevice.reward)}</span>
                  <span className="metric-pill">Bill {formatDate(selectedDevice.billDate)}</span>
                </div>
                <div className="button-row">
                  <button
                    className="secondary-button"
                    type="button"
                    onClick={() => void handleNameCheck(pickString(selectedDevice.id, selectedDevice._id))}
                    disabled={nameCheckLoading}
                  >
                    {nameCheckLoading ? <LoadingSpinner small label="Checking name match" /> : null}
                    {nameCheckLoading ? "Checking" : "Check Name Match"}
                  </button>
                  <button
                    className="primary-button"
                    type="button"
                    onClick={() => void handleLoadReport(pickString(selectedDevice.id, selectedDevice._id))}
                    disabled={reportLoading}
                  >
                    {reportLoading ? <LoadingSpinner small label="Loading report" /> : null}
                    {reportLoading ? "Loading report" : "Load Report"}
                  </button>
                </div>
                <div className="cards-grid">
                  {pickString(selectedDevice.deviceImageUrl) ? (
                    <article className="data-card">
                      <h4>Device Image</h4>
                      <img className="device-preview" src={pickString(selectedDevice.deviceImageUrl)} alt="Device upload" />
                    </article>
                  ) : null}
                  {pickString(selectedDevice.purchaseProofUrl) ? (
                    <article className="data-card">
                      <h4>Purchase Proof</h4>
                      <a className="primary-button" href={pickString(selectedDevice.purchaseProofUrl)} target="_blank" rel="noreferrer">
                        Open Proof
                      </a>
                    </article>
                  ) : null}
                </div>
                {Array.isArray(selectedDevice.reviewReasons) && selectedDevice.reviewReasons.length ? (
                  <div className="message error">{(selectedDevice.reviewReasons as string[]).join(", ")}</div>
                ) : null}
                {Array.isArray(selectedDevice.reportedIssues) && selectedDevice.reportedIssues.length ? (
                  <div className="inline-metrics">
                    {(selectedDevice.reportedIssues as string[]).map((issue) => (
                      <span className="metric-pill" key={issue}>
                        {labelize(issue)}
                      </span>
                    ))}
                  </div>
                ) : null}

                <div className="metric-list">
                  <div className="metric-item">
                    <span>Declared Owner</span>
                    <strong>{pickString(selectedDevice.declaredOwnerName, "-")}</strong>
                  </div>
                  <div className="metric-item">
                    <span>Extracted Name</span>
                    <strong>{pickString(selectedDevice.extractedConsumerName, "-")}</strong>
                  </div>
                  <div className="metric-item">
                    <span>Name Match</span>
                    <strong>{pickString(selectedDevice.nameMatchStatus, "PENDING")}</strong>
                  </div>
                  <div className="metric-item">
                    <span>Reason</span>
                    <strong>{pickString(selectedDevice.nameMatchReason, "-")}</strong>
                  </div>
                </div>

                {nameCheckResult ? (
                  <section className="panel">
                    <SectionHeader title="Name Match Result" description="Manual OCR name comparison result." />
                    <div className="metric-list">
                      <div className="metric-item">
                        <span>Status</span>
                        <strong>{pickString(nameCheckResult.status, "-")}</strong>
                      </div>
                      <div className="metric-item">
                        <span>Extracted Name</span>
                        <strong>{pickString(nameCheckResult.extractedName, "-")}</strong>
                      </div>
                      <div className="metric-item">
                        <span>Matched Tokens</span>
                        <strong>{Array.isArray(nameCheckResult.matchedTokens) ? (nameCheckResult.matchedTokens as string[]).join(", ") || "-" : "-"}</strong>
                      </div>
                      <div className="metric-item">
                        <span>Reason</span>
                        <strong>{pickString(nameCheckResult.reason, "-")}</strong>
                      </div>
                    </div>
                  </section>
                ) : null}

                {deviceReport ? (
                  <section className="panel">
                    <SectionHeader title="Verification Report" description="Report dashboard generated after verification." />
                    <div className="cards-grid">
                      <article className="data-card">
                        <h4>Summary</h4>
                        <div className="metric-list">
                          {Object.entries((deviceReport.summary as Record<string, unknown> | undefined) || {}).map(([key, value]) => (
                            <div className="metric-item" key={key}>
                              <span>{labelize(key)}</span>
                              <strong>{typeof value === "number" ? formatNumber(value) : key.toLowerCase().includes("reward") ? formatCurrency(value) : String(value || "-")}</strong>
                            </div>
                          ))}
                        </div>
                      </article>
                      <article className="data-card">
                        <h4>OCR Report</h4>
                        <div className="metric-list">
                          {Object.entries((deviceReport.ocr as Record<string, unknown> | undefined) || {}).map(([key, value]) => {
                            if (key === "reviewReasons" && Array.isArray(value)) {
                              return (
                                <div className="metric-item" key={key}>
                                  <span>{labelize(key)}</span>
                                  <strong>{(value as string[]).join(", ") || "-"}</strong>
                                </div>
                              );
                            }

                            return (
                              <div className="metric-item" key={key}>
                                <span>{labelize(key)}</span>
                                <strong>{typeof value === "number" ? formatCurrency(value) : String(value || "-")}</strong>
                              </div>
                            );
                          })}
                        </div>
                      </article>
                    </div>
                    <div className="panel">
                      <SectionHeader title="Blockchain Timeline" description="Each step logged to the blockchain API." />
                      {Array.isArray(deviceReport.blockchainTimeline) && deviceReport.blockchainTimeline.length ? (
                        <div className="compact-cards-grid">
                          {(deviceReport.blockchainTimeline as Record<string, unknown>[]).map((event, index) => (
                            <article className="data-card compact-card" key={`${pickString(event.externalId)}-${index}`}>
                              <div className="split-header">
                                <h4>{labelize(event.eventType)}</h4>
                                <StatusBadge status={pickString(event.status, "QUEUED")} />
                              </div>
                              <div className="metric-list">
                                <div className="metric-item">
                                  <span>Time</span>
                                  <strong>{formatDate(event.createdAt)}</strong>
                                </div>
                                <div className="metric-item">
                                  <span>Reference</span>
                                  <strong>{pickString(event.externalId, "-")}</strong>
                                </div>
                              </div>
                              {pickString(event.error) ? <div className="message error">{pickString(event.error)}</div> : null}
                            </article>
                          ))}
                        </div>
                      ) : (
                        <PanelState title="No blockchain events yet" description="Event logs will appear here after each lifecycle step." />
                      )}
                    </div>
                  </section>
                ) : null}
              </div>
            ) : null}
          </section>
        </div>
      </>
    </AppShell>
  );
}
