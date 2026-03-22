import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { API_BASE_URL } from "../app/config";
import { extractArray, extractObject, formatCurrency, formatNumber, getErrorMessage, pickNumber, pickString } from "../app/utils";
import { AppShell } from "../components/shared/AppShell";
import { PanelState } from "../components/shared/PanelState";
import { SectionHeader } from "../components/shared/SectionHeader";
import { StatCard } from "../components/dashboard/StatCard";
import { EarningsChart } from "../components/dashboard/EarningsChart";
import { StatusBadge } from "../components/shared/StatusBadge";
import { LoadingSpinner } from "../components/shared/LoadingSpinner";

export function UserDashboardPage() {
  const [dashboard, setDashboard] = useState<Record<string, unknown>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadDashboard = async () => {
    setLoading(true);
    setError("");

    try {
      const token = localStorage.getItem("token");
      const response = await fetch(`${API_BASE_URL}/user/dashboard`, {
        headers: {
          Authorization: `Bearer ${token || ""}`
        }
      });

      const payload = await response.json();

      if (!response.ok) {
        throw new Error((payload as { message?: string }).message || "Failed to load user dashboard.");
      }

      setDashboard(extractObject<Record<string, unknown>>(payload));
    } catch (loadError) {
      setError(getErrorMessage(loadError));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadDashboard();
    const intervalId = window.setInterval(() => {
      void loadDashboard();
    }, 15000);

    return () => {
      window.clearInterval(intervalId);
    };
  }, []);
  const recentDevices = extractArray(dashboard.recentDevices);

  return (
    <AppShell
      title="User Dashboard"
      subtitle="Your submissions, monthly points, and reward balance."
      actions={
        <div className="button-row">
          <Link className="primary-button" to="/devices">
            Submit Device
          </Link>
          <button className="secondary-button" onClick={() => void loadDashboard()} disabled={loading}>
            {loading ? <LoadingSpinner small label="Refreshing dashboard" /> : null}
            {loading ? "Refreshing" : "Refresh"}
          </button>
        </div>
      }
    >
      <>
        {error ? <div className="message error">{error}</div> : null}

        <div className="stats-grid">
          <StatCard title="Submitted" value={formatNumber(dashboard.submittedDevices)} meta="Live queue" />
          <StatCard title="Review" value={formatNumber(dashboard.reviewRequired)} meta="OCR checks" />
          <StatCard title="Verified" value={formatNumber(dashboard.verifiedDevices)} meta="Completed" />
          <StatCard title="ReCoins" value={formatNumber(dashboard.recoins)} meta="Wallet balance" />
        </div>

        <div className="page-grid">
          <div className="span-7">
            <EarningsChart
              data={dashboard.pointsTrend}
              title="Monthly Points"
              description="ReCoins earned per month."
              type="number"
              emptyTitle="No points yet"
              emptyDescription="Monthly ReCoins will show here after verified payouts."
            />
          </div>

          <div className="span-5">
            <section className="panel">
              <SectionHeader title="Reward Snapshot" description="Live account summary." />
              <div className="metric-list">
                <div className="metric-item">
                  <span>Total Reward</span>
                  <strong>{formatCurrency(dashboard.totalReward)}</strong>
                </div>
                <div className="metric-item">
                  <span>ReCoins Balance</span>
                  <strong>{formatNumber(dashboard.recoins)}</strong>
                </div>
                <div className="metric-item">
                  <span>Leaderboard Points</span>
                  <strong>{formatNumber(dashboard.score)}</strong>
                </div>
              </div>
            </section>
          </div>

          <div className="span-12">
            <section className="panel">
              <SectionHeader title="Recent Flow" description="Latest submissions." />
              {loading ? (
                <PanelState title="Loading submissions" description="Syncing your latest activity." loading />
              ) : recentDevices.length ? (
                <div className="compact-cards-grid">
                  {recentDevices.map((device) => {
                    const record = device as Record<string, unknown>;
                    const latestTask = (record.latestTask as Record<string, unknown> | undefined) || {};
                    return (
                      <article className="data-card compact-card" key={String(record.id || record._id)}>
                        <div className="split-header">
                          <div>
                            <h4>
                              {pickString(record.brand)} {pickString(record.model)}
                            </h4>
                            <p>{pickString(record.vendorName, "Bill review pending")}</p>
                          </div>
                          <StatusBadge status={pickString(record.status)} />
                        </div>
                        <div className="inline-metrics">
                          <span className="metric-pill">OCR {pickString(record.ocrStatus, "PENDING")}</span>
                          <span className="metric-pill">Track {pickString(record.processingTrack, "Pending")}</span>
                          <span className="metric-pill">Reward {formatCurrency(record.reward)}</span>
                          <span className="metric-pill">ReCoins {formatNumber(pickNumber(latestTask.rewardPoints, 0))}</span>
                        </div>
                        {pickString(record.deviceImageUrl) ? (
                          <img className="device-preview compact-preview" src={pickString(record.deviceImageUrl)} alt={pickString(record.model, "Device")} />
                        ) : null}
                        {Array.isArray(record.reviewReasons) && record.reviewReasons.length ? (
                          <div className="message error">{(record.reviewReasons as string[]).join(", ")}</div>
                        ) : null}
                      </article>
                    );
                  })}
                </div>
              ) : (
                <PanelState title="No submissions yet" description="Your first verified device will appear here." />
              )}
            </section>
          </div>
        </div>
      </>
    </AppShell>
  );
}
