import { useEffect, useState } from "react";
import { API_BASE_URL } from "../app/config";
import { extractArray, extractObject, formatCurrency, formatNumber, getErrorMessage, pickNumber, pickString } from "../app/utils";
import { AssignedPickupCard } from "../components/collector/AssignedPickupCard";
import { AvailableDeviceCard } from "../components/collector/AvailableDeviceCard";
import { VerifyPickupModal } from "../components/collector/VerifyPickupModal";
import { EarningsChart } from "../components/dashboard/EarningsChart";
import { StatCard } from "../components/dashboard/StatCard";
import { AppShell } from "../components/shared/AppShell";
import { PanelState } from "../components/shared/PanelState";
import { SectionHeader } from "../components/shared/SectionHeader";

type DashboardPayload = {
  todayEarnings?: number;
  totalCompleted?: number;
  earningsData?: unknown[];
  nearbyPickups?: unknown[];
};

export function CollectorDashboard() {
  const [dashboard, setDashboard] = useState<DashboardPayload>({});
  const [assignedPickups, setAssignedPickups] = useState<Record<string, unknown>[]>([]);
  const [allDevices, setAllDevices] = useState<Record<string, unknown>[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [busyKey, setBusyKey] = useState("");
  const [claimBusyId, setClaimBusyId] = useState("");
  const [verifyLoading, setVerifyLoading] = useState(false);
  const [selectedPickup, setSelectedPickup] = useState<Record<string, unknown> | null>(null);

  const loadCollectorData = async () => {
    setLoading(true);
    setError("");

    try {
      const token = localStorage.getItem("token");
      const headers = {
        Authorization: `Bearer ${token || ""}`
      };

      const [dashboardResponse, assignedResponse, devicesResponse] = await Promise.all([
        fetch(`${API_BASE_URL}/collector/dashboard`, { headers }),
        fetch(`${API_BASE_URL}/collector/assigned`, { headers }),
        fetch(`${API_BASE_URL}/collector/all-devices`, { headers })
      ]);

      const [dashboardPayload, assignedPayload, devicesPayload] = await Promise.all([
        dashboardResponse.json(),
        assignedResponse.json(),
        devicesResponse.json()
      ]);

      if (!dashboardResponse.ok) {
        throw new Error((dashboardPayload as { message?: string }).message || "Failed to load collector dashboard.");
      }

      if (!assignedResponse.ok) {
        throw new Error((assignedPayload as { message?: string }).message || "Failed to load assigned pickups.");
      }

      if (!devicesResponse.ok) {
        throw new Error((devicesPayload as { message?: string }).message || "Failed to load all devices.");
      }

      const collectorDashboard = extractObject<DashboardPayload>(dashboardPayload);
      const normalizedDashboard: DashboardPayload = {
        todayEarnings: pickNumber(collectorDashboard.todayEarnings, (collectorDashboard as Record<string, unknown>).earningsToday),
        totalCompleted: pickNumber(collectorDashboard.totalCompleted),
        earningsData: extractArray(collectorDashboard.earningsData),
        nearbyPickups: extractArray(collectorDashboard.nearbyPickups)
      };

      setDashboard(normalizedDashboard);
      setAssignedPickups(extractArray(assignedPayload) as Record<string, unknown>[]);
      setAllDevices(extractArray(devicesPayload) as Record<string, unknown>[]);
    } catch (loadError) {
      setError(getErrorMessage(loadError));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadCollectorData();
    const intervalId = window.setInterval(() => {
      void loadCollectorData();
    }, 15000);

    return () => {
      window.clearInterval(intervalId);
    };
  }, []);

  const updatePickupStatus = async (pickupId: string, status: "ACCEPTED" | "PICKED_UP" | "REJECTED") => {
    setBusyKey(`${pickupId}-${status}`);
    setError("");
    setSuccess("");

    try {
      const token = localStorage.getItem("token");
      const response = await fetch(`${API_BASE_URL}/collector/${pickupId}/status`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token || ""}`
        },
        body: JSON.stringify({ status })
      });

      const payload = await response.json();

      if (!response.ok) {
        throw new Error((payload as { message?: string }).message || "Status update failed.");
      }

      setSuccess(`Pickup ${pickupId} updated to ${status}.`);
      await loadCollectorData();
    } catch (statusError) {
      setError(getErrorMessage(statusError));
    } finally {
      setBusyKey("");
    }
  };

  const claimPickup = async (deviceId: string) => {
    setClaimBusyId(deviceId);
    setError("");
    setSuccess("");

    try {
      const token = localStorage.getItem("token");
      const response = await fetch(`${API_BASE_URL}/collector/create`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token || ""}`
        },
        body: JSON.stringify({ deviceId })
      });

      const payload = await response.json();

      if (!response.ok) {
        throw new Error((payload as { message?: string }).message || "Claim request failed.");
      }

      setSuccess(`Device ${deviceId} claimed successfully.`);
      await loadCollectorData();
    } catch (claimError) {
      setError(getErrorMessage(claimError));
    } finally {
      setClaimBusyId("");
    }
  };

  const submitVerification = async (payload: {
    isConditionOk: boolean;
    inspectionCondition: string;
    outcome: "BUY_FOR_SELF" | "MARKETPLACE" | "RECYCLE";
    finalReward: number;
  }) => {
    if (!selectedPickup) {
      return;
    }

    const pickupId = pickString(selectedPickup.id, selectedPickup._id, selectedPickup.pickupId);
    setVerifyLoading(true);
    setError("");
    setSuccess("");

    try {
      const token = localStorage.getItem("token");
      const response = await fetch(`${API_BASE_URL}/collector/${pickupId}/verify`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token || ""}`
        },
        body: JSON.stringify(payload)
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error((result as { message?: string }).message || "Verification failed.");
      }

      setSelectedPickup(null);
      setSuccess(`Pickup ${pickupId} verified successfully.`);
      await loadCollectorData();
    } catch (verifyError) {
      setError(getErrorMessage(verifyError));
    } finally {
      setVerifyLoading(false);
    }
  };

  const activeAssignedPickups = assignedPickups.filter((pickup) => {
    const status = pickString(pickup.status, "").toUpperCase();
    return status === "ASSIGNED" || status === "ACCEPTED" || status === "PICKED_UP";
  });

  const activePickupsCount = activeAssignedPickups.filter((pickup) => {
    const status = pickString(pickup.status, "").toUpperCase();
    return status === "ACCEPTED" || status === "PICKED_UP";
  }).length;

  const nearbyPickupsCount = extractArray(dashboard.nearbyPickups).length;
  const availableDevices = allDevices;

  return (
    <AppShell
      title="Collector Dashboard"
      subtitle="Fully wired collector operations board powered by direct calls to the monolith server."
      actions={
        <button className="secondary-button" onClick={() => void loadCollectorData()} disabled={loading}>
          {loading ? "Refreshing..." : "Refresh"}
        </button>
      }
    >
      <>
        {error ? <div className="message error">{error}</div> : null}
        {success ? <div className="message success">{success}</div> : null}

        <div className="stats-grid">
          <StatCard title="Active Pickups" value={formatNumber(activePickupsCount)} meta="Assigned with ACCEPTED or PICKED_UP" />
          <StatCard title="Today's Earnings" value={formatCurrency(dashboard.todayEarnings)} meta="From collector dashboard feed" />
          <StatCard title="Total Completed" value={formatNumber(dashboard.totalCompleted)} meta="Lifetime completed pickups" />
          <StatCard title="Available Nearby" value={formatNumber(nearbyPickupsCount)} meta="Submitted and review-required devices in queue" />
        </div>

        <div className="page-grid">
          <div className="span-7">
            <EarningsChart data={dashboard.earningsData} />
          </div>

          <div className="span-5">
            <section className="panel">
              <SectionHeader
                title="Collector Snapshot"
                description="Live pickup metrics pulled from three collector endpoints."
              />
              <div className="metric-list">
                <div className="metric-item">
                  <span>Assigned</span>
                  <strong>{formatNumber(activeAssignedPickups.length)}</strong>
                </div>
                <div className="metric-item">
                  <span>Available Devices</span>
                  <strong>{formatNumber(availableDevices.length)}</strong>
                </div>
                <div className="metric-item">
                  <span>Nearby Feed</span>
                  <strong>{formatNumber(nearbyPickupsCount)}</strong>
                </div>
                <div className="metric-item">
                  <span>Sync Window</span>
                  <strong>15 sec</strong>
                </div>
              </div>
            </section>
          </div>

          <div className="span-8">
            <section className="panel">
              <SectionHeader title="Assigned Pickups" description="Accept, mark picked up, and verify every assigned request." />
              {loading ? (
                <PanelState title="Loading assigned pickups" description="Waiting for `GET /api/collector/assigned`." />
              ) : activeAssignedPickups.length ? (
                <div className="card-stack">
                  {activeAssignedPickups.map((pickup) => (
                    <AssignedPickupCard
                      key={pickString(pickup.id, pickup._id, pickup.pickupId)}
                      pickup={pickup}
                      busyKey={busyKey}
                      onStatusUpdate={updatePickupStatus}
                      onVerify={setSelectedPickup}
                    />
                  ))}
                </div>
              ) : (
                <PanelState title="No active assignments" description="Verified or rejected items move out of the live dashboard and into history." />
              )}
            </section>
          </div>

          <div className="span-4">
            <section className="panel">
              <SectionHeader title="Available Devices" description="Collector queue with claimable submissions and review-required items." />
              {loading ? (
                <PanelState title="Loading nearby devices" description="Waiting for `GET /api/collector/all-devices`." />
              ) : availableDevices.length ? (
                <div className="card-stack">
                  {availableDevices.map((device) => (
                    <AvailableDeviceCard
                      key={pickString(device.id, device._id)}
                      device={device}
                      busyId={claimBusyId}
                      onClaim={claimPickup}
                    />
                  ))}
                </div>
              ) : (
                <PanelState title="No claimable devices" description="Only devices with status `SUBMITTED` are shown here." />
              )}
            </section>
          </div>
        </div>

        <VerifyPickupModal
          pickup={selectedPickup}
          loading={verifyLoading}
          onClose={() => setSelectedPickup(null)}
          onSubmit={submitVerification}
        />
      </>
    </AppShell>
  );
}
