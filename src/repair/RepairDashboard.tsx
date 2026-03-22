import { useEffect, useState } from "react";
import { API_BASE_URL } from "../app/config";
import { extractArray, extractObject, formatNumber, getErrorMessage } from "../app/utils";
import { RepairCard } from "../components/repair/RepairCard";
import { RecyclingCard } from "../components/repair/RecyclingCard";
import { AppShell } from "../components/shared/AppShell";
import { PanelState } from "../components/shared/PanelState";
import { SectionHeader } from "../components/shared/SectionHeader";
import { StatCard } from "../components/dashboard/StatCard";

export function RepairDashboard() {
  const [dashboard, setDashboard] = useState<Record<string, unknown>>({});
  const [repairs, setRepairs] = useState<Record<string, unknown>[]>([]);
  const [recycling, setRecycling] = useState<Record<string, unknown>[]>([]);
  const [loading, setLoading] = useState(true);
  const [repairBusyId, setRepairBusyId] = useState("");
  const [recyclingBusyId, setRecyclingBusyId] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const loadRepairData = async () => {
    setLoading(true);
    setError("");

    try {
      const token = localStorage.getItem("token");
      const headers = {
        Authorization: `Bearer ${token || ""}`
      };

      const [dashboardResponse, repairsResponse, recyclingResponse] = await Promise.all([
        fetch(`${API_BASE_URL}/repair/dashboard`, { headers }),
        fetch(`${API_BASE_URL}/repair/repairs`, { headers }),
        fetch(`${API_BASE_URL}/repair/recycling`, { headers })
      ]);

      const [dashboardPayload, repairsPayload, recyclingPayload] = await Promise.all([
        dashboardResponse.json(),
        repairsResponse.json(),
        recyclingResponse.json()
      ]);

      if (!dashboardResponse.ok) {
        throw new Error((dashboardPayload as { message?: string }).message || "Failed to load repair dashboard.");
      }

      if (!repairsResponse.ok) {
        throw new Error((repairsPayload as { message?: string }).message || "Failed to load repairs queue.");
      }

      if (!recyclingResponse.ok) {
        throw new Error((recyclingPayload as { message?: string }).message || "Failed to load recycling queue.");
      }

      setDashboard(extractObject<Record<string, unknown>>(dashboardPayload));
      setRepairs(extractArray(repairsPayload) as Record<string, unknown>[]);
      setRecycling(extractArray(recyclingPayload) as Record<string, unknown>[]);
    } catch (loadError) {
      setError(getErrorMessage(loadError));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadRepairData();
  }, []);

  const handleRepairUpdate = async (repairId: string, status: string) => {
    setRepairBusyId(repairId);
    setError("");
    setSuccess("");

    try {
      const token = localStorage.getItem("token");
      const response = await fetch(`${API_BASE_URL}/repair/repairs/${repairId}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token || ""}`
        },
        body: JSON.stringify({ status })
      });

      const payload = await response.json();

      if (!response.ok) {
        throw new Error((payload as { message?: string }).message || "Failed to update repair.");
      }

      setSuccess(`Repair ${repairId} updated.`);
      await loadRepairData();
    } catch (saveError) {
      setError(getErrorMessage(saveError));
    } finally {
      setRepairBusyId("");
    }
  };

  const handleRecyclingUpdate = async (recyclingId: string, status: string) => {
    setRecyclingBusyId(recyclingId);
    setError("");
    setSuccess("");

    try {
      const token = localStorage.getItem("token");
      const response = await fetch(`${API_BASE_URL}/repair/recycling/${recyclingId}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token || ""}`
        },
        body: JSON.stringify({ status })
      });

      const payload = await response.json();

      if (!response.ok) {
        throw new Error((payload as { message?: string }).message || "Failed to update recycling item.");
      }

      setSuccess(`Recycling item ${recyclingId} updated.`);
      await loadRepairData();
    } catch (saveError) {
      setError(getErrorMessage(saveError));
    } finally {
      setRecyclingBusyId("");
    }
  };

  return (
    <AppShell
      title="Repair Dashboard"
      subtitle="Repair and recycling queues with direct patch actions on every card."
      actions={
        <button className="secondary-button" onClick={() => void loadRepairData()} disabled={loading}>
          {loading ? "Refreshing..." : "Refresh"}
        </button>
      }
    >
      <>
        {error ? <div className="message error">{error}</div> : null}
        {success ? <div className="message success">{success}</div> : null}

        <div className="stats-grid">
          <StatCard title="Repair Queue" value={formatNumber(repairs.length)} meta="Items from repairs queue" />
          <StatCard title="Recycling Queue" value={formatNumber(recycling.length)} meta="Items from recycling queue" />
          <StatCard title="Processed Today" value={formatNumber(dashboard.processedToday)} meta="Repair dashboard metric" />
          <StatCard title="Recovered Parts" value={formatNumber(dashboard.partsRecovered)} meta="Recovery stat from backend" />
        </div>

        <div className="repair-grid">
          <section className="panel">
            <SectionHeader title="Repairs" description="Live queue from `GET /api/repair/repairs`." />
            {loading ? (
              <PanelState title="Loading repairs" description="Waiting for repair jobs." />
            ) : repairs.length ? (
              <div className="card-stack">
                {repairs.map((item) => (
                  <RepairCard key={String(item.id || item._id)} item={item} busyId={repairBusyId} onSave={handleRepairUpdate} />
                ))}
              </div>
            ) : (
              <PanelState title="No repair jobs" description="Repair jobs will appear here when the backend provides them." />
            )}
          </section>

          <section className="panel">
            <SectionHeader title="Recycling" description="Live queue from `GET /api/repair/recycling`." />
            {loading ? (
              <PanelState title="Loading recycling" description="Waiting for recycling jobs." />
            ) : recycling.length ? (
              <div className="card-stack">
                {recycling.map((item) => (
                  <RecyclingCard
                    key={String(item.id || item._id)}
                    item={item}
                    busyId={recyclingBusyId}
                    onSave={handleRecyclingUpdate}
                  />
                ))}
              </div>
            ) : (
              <PanelState title="No recycling jobs" description="Recycling queue is currently empty." />
            )}
          </section>
        </div>
      </>
    </AppShell>
  );
}
