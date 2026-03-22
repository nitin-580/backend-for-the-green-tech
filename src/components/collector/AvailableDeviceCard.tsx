import { formatCurrency, formatDate, labelize, pickNumber, pickString } from "../../app/utils";
import { StatusBadge } from "../shared/StatusBadge";

type AvailableDeviceCardProps = {
  device: Record<string, unknown>;
  busyId: string;
  onClaim: (deviceId: string) => Promise<void>;
};

export function AvailableDeviceCard({ device, busyId, onClaim }: AvailableDeviceCardProps) {
  const deviceId = pickString(device.id, device._id);
  const brand = pickString(device.brand, (device.device as Record<string, unknown> | undefined)?.brand);
  const model = pickString(device.model, (device.device as Record<string, unknown> | undefined)?.model);
  const reward = pickNumber(device.reward, device.estimatedReward, device.points);
  const status = pickString(device.status, "SUBMITTED");
  const imageUrl = pickString(device.deviceImageUrl);
  const reviewReasons = Array.isArray(device.reviewReasons) ? (device.reviewReasons as string[]) : [];
  const reportedIssues = Array.isArray(device.reportedIssues) ? (device.reportedIssues as string[]) : [];

  return (
    <article className="data-card">
      <div className="split-header">
        <div>
          <h4>
            {brand} {model}
          </h4>
          <p>Device ID: {deviceId}</p>
        </div>
        <StatusBadge status={status} />
      </div>

      <div className="inline-metrics">
        <span className="metric-pill">Reward {reward ? formatCurrency(reward) : "TBD"}</span>
        <span className="metric-pill">Zone {pickString(device.city, device.zone, device.location)}</span>
        <span className="metric-pill">Owner {pickString(device.declaredOwnerName, (device.userId as Record<string, unknown> | undefined)?.name, "Pending")}</span>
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

      {reviewReasons.length ? <div className="message error">{reviewReasons.join(", ")}</div> : null}

      <button className="primary-button" onClick={() => onClaim(deviceId)} disabled={busyId === deviceId}>
        {busyId === deviceId ? "Claiming..." : status === "REVIEW_REQUIRED" ? "Start Review" : "Claim Pickup"}
      </button>
    </article>
  );
}
