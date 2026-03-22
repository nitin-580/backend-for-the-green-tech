import { useState } from "react";
import { labelize, pickString } from "../../app/utils";
import { StatusBadge } from "../shared/StatusBadge";

type RepairCardProps = {
  item: Record<string, unknown>;
  busyId: string;
  onSave: (repairId: string, status: string) => Promise<void>;
};

export function RepairCard({ item, busyId, onSave }: RepairCardProps) {
  const repairId = pickString(item.id, item._id);
  const [status, setStatus] = useState(pickString(item.status, "IN_REVIEW"));

  return (
    <article className="data-card">
      <div className="split-header">
        <div>
          <h4>{pickString(item.title, item.deviceName, item.name)}</h4>
          <p>{pickString(item.description, item.issue, "Repair queue item")}</p>
        </div>
        <StatusBadge status={pickString(item.status, "IN_REVIEW")} />
      </div>

      <div className="field">
        <label>Status</label>
        <select value={status} onChange={(event) => setStatus(event.target.value)}>
          <option value="IN_REVIEW">IN_REVIEW</option>
          <option value="IN_PROGRESS">IN_PROGRESS</option>
          <option value="READY_FOR_MARKET">READY_FOR_MARKET</option>
          <option value="COMPLETED">COMPLETED</option>
        </select>
      </div>

      <div className="inline-metrics">
        <span className="metric-pill">{labelize(item.priority)}</span>
        <span className="metric-pill">{pickString(item.technician, item.assignee, "Unassigned")}</span>
      </div>

      <button className="primary-button" onClick={() => void onSave(repairId, status)} disabled={busyId === repairId}>
        {busyId === repairId ? "Saving..." : "Update Repair"}
      </button>
    </article>
  );
}
