import { formatCurrency, formatDate, labelize, pickNumber, pickString } from "../../app/utils";
import { StatusBadge } from "../shared/StatusBadge";

type AssignedPickupCardProps = {
  pickup: Record<string, unknown>;
  busyKey: string;
  onStatusUpdate: (pickupId: string, status: "ACCEPTED" | "PICKED_UP" | "REJECTED") => Promise<void>;
  onVerify: (pickup: Record<string, unknown>) => void;
};

export function AssignedPickupCard({ pickup, busyKey, onStatusUpdate, onVerify }: AssignedPickupCardProps) {
  const pickupId = pickString(pickup.id, pickup._id, pickup.pickupId);
  const device = (pickup.device as Record<string, unknown> | undefined) || {};
  const brand = pickString(device.brand, pickup.brand);
  const model = pickString(device.model, pickup.model);
  const reward = pickNumber(pickup.reward, pickup.estimatedReward, device.reward);
  const status = pickString(pickup.status, "PENDING");
  const imageUrl = pickString(device.deviceImageUrl);
  const reportedIssues = Array.isArray(device.reportedIssues) ? (device.reportedIssues as string[]) : [];

  return (
    <article className="data-card">
      <div className="split-header">
        <div>
          <h4>
            {brand} {model}
          </h4>
          <p>Pickup ID: {pickupId}</p>
        </div>
        <StatusBadge status={status} />
      </div>

      <div className="inline-metrics">
        <span className="metric-pill">Reward {reward ? formatCurrency(reward) : "pending"}</span>
        <span className="metric-pill">Owner {pickString(device.declaredOwnerName, (device.userId as Record<string, unknown> | undefined)?.name, "Pending")}</span>
        <span className="metric-pill">Working {pickString(device.workingStatus, "Unknown")}</span>
        <span className="metric-pill">Bill {formatDate(device.billDate)}</span>
      </div>

      {reportedIssues.length ? (
        <div className="inline-metrics">
          {reportedIssues.map((issue) => (
            <span className="metric-pill" key={issue}>
              {labelize(issue)}
            </span>
          ))}
        </div>
      ) : null}

      {imageUrl ? <img className="device-preview" src={imageUrl} alt={`${brand} ${model}`} /> : null}

      <div className="button-row">
        <button
          className="secondary-button"
          onClick={() => onStatusUpdate(pickupId, "ACCEPTED")}
          disabled={busyKey === `${pickupId}-ACCEPTED` || status === "ACCEPTED" || status === "PICKED_UP" || status === "VERIFIED"}
        >
          {busyKey === `${pickupId}-ACCEPTED` ? "Saving..." : "Accept Pickup"}
        </button>

        <button
          className="ghost-button"
          onClick={() => onStatusUpdate(pickupId, "PICKED_UP")}
          disabled={busyKey === `${pickupId}-PICKED_UP` || status === "PICKED_UP"}
        >
          {busyKey === `${pickupId}-PICKED_UP` ? "Saving..." : "Mark Picked Up"}
        </button>

        <button
          className="danger-button"
          onClick={() => onStatusUpdate(pickupId, "REJECTED")}
          disabled={busyKey === `${pickupId}-REJECTED` || status === "VERIFIED"}
        >
          {busyKey === `${pickupId}-REJECTED` ? "Saving..." : "Reject"}
        </button>

        <button className="primary-button" onClick={() => onVerify(pickup)}>
          Verify
        </button>
      </div>
    </article>
  );
}
