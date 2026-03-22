import { useEffect, useState } from "react";
import { API_BASE_URL } from "../app/config";
import { extractArray, formatCurrency, formatDate, formatNumber, getErrorMessage, getStoredRole, pickNumber, pickString } from "../app/utils";
import { AppShell } from "../components/shared/AppShell";
import { PanelState } from "../components/shared/PanelState";
import { SectionHeader } from "../components/shared/SectionHeader";
import { StatusBadge } from "../components/shared/StatusBadge";

export function HistoryPage() {
  const role = getStoredRole();
  const [items, setItems] = useState<Record<string, unknown>[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadHistory = async () => {
    setLoading(true);
    setError("");

    try {
      const token = localStorage.getItem("token");
      const endpoint = role === "COLLECTOR" ? "/collector/assigned" : "/devices";
      const response = await fetch(`${API_BASE_URL}${endpoint}`, {
        headers: {
          Authorization: `Bearer ${token || ""}`
        }
      });

      const payload = await response.json();

      if (!response.ok) {
        throw new Error((payload as { message?: string }).message || "Failed to load history.");
      }

      setItems(extractArray(payload) as Record<string, unknown>[]);
    } catch (historyError) {
      setError(getErrorMessage(historyError));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadHistory();
  }, []);

  return (
    <AppShell
      title="History"
      subtitle={
        role === "COLLECTOR"
          ? "Accepted, rejected, and verified collector decisions with stored 2% commission."
          : "Submission and verification history with reward amounts, ReCoins settlement, and OCR state."
      }
      actions={
        <button className="secondary-button" onClick={() => void loadHistory()} disabled={loading}>
          {loading ? "Refreshing..." : "Refresh"}
        </button>
      }
    >
      <>
        {error ? <div className="message error">{error}</div> : null}

        <section className="panel">
          <SectionHeader title={role === "COLLECTOR" ? "Collector History" : "User History"} description="Every entry is loaded live from the backend." />
          {loading ? (
            <PanelState title="Loading history" description="Waiting for history records." />
          ) : items.length ? (
            <div className="cards-grid">
              {items.map((item) => {
                const record = item as Record<string, unknown>;
                const device = (record.device as Record<string, unknown> | undefined) || record;
                const latestTask = (device.latestTask as Record<string, unknown> | undefined) || {};

                return (
                  <article className="data-card" key={String(record.id || record._id || device.id || device._id)}>
                    <div className="split-header">
                      <div>
                        <h4>
                          {pickString(device.brand)} {pickString(device.model)}
                        </h4>
                        <p>{role === "COLLECTOR" ? `Decision saved ${formatDate(record.createdAt)}` : `Submitted ${formatDate(device.createdAt)}`}</p>
                      </div>
                      <StatusBadge status={pickString(record.status, device.status)} />
                    </div>

                    <div className="metric-list">
                      <div className="metric-item">
                        <span>{role === "COLLECTOR" ? "User Amount" : "Reward"}</span>
                        <strong>{formatCurrency(record.finalReward || device.reward)}</strong>
                      </div>
                      <div className="metric-item">
                        <span>{role === "COLLECTOR" ? "My Commission" : "ReCoins"}</span>
                        <strong>
                          {role === "COLLECTOR"
                            ? formatCurrency(record.collectorCommission || record.platformCommission)
                            : formatNumber(pickNumber(latestTask.rewardPoints, 0))}
                        </strong>
                      </div>
                      <div className="metric-item">
                        <span>{role === "COLLECTOR" ? "Outcome" : "Reward Status"}</span>
                        <strong>{role === "COLLECTOR" ? pickString(record.outcome, latestTask.outcome, device.processingTrack, "-") : pickString(latestTask.rewardStatus, latestTask.status, device.ocrStatus, "PENDING")}</strong>
                      </div>
                      <div className="metric-item">
                        <span>{role === "COLLECTOR" ? "Condition" : "Track"}</span>
                        <strong>{role === "COLLECTOR" ? pickString(record.inspectionCondition, latestTask.inspectionCondition, device.vendorName, "-") : pickString(latestTask.outcome, device.processingTrack, "-")}</strong>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          ) : (
            <PanelState title="No history yet" description="As actions are saved, they will appear here." />
          )}
        </section>
      </>
    </AppShell>
  );
}
