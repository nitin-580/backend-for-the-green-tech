import { useState } from "react";
import { labelize, pickString } from "../../app/utils";
import { StatusBadge } from "../shared/StatusBadge";

type RecyclingCardProps = {
  item: Record<string, unknown>;
  busyId: string;
  onSave: (recyclingId: string, status: string) => Promise<void>;
};

export function RecyclingCard({ item, busyId, onSave }: RecyclingCardProps) {
  const recyclingId = pickString(item.id, item._id);
  const [status, setStatus] = useState(pickString(item.status, "SORTING"));

  return (
    <article className="data-card">
      <div className="split-header">
        <div>
          <h4>{pickString(item.title, item.deviceName, item.name)}</h4>
          <p>{pickString(item.description, item.materials, "Recycling queue item")}</p>
        </div>
        <StatusBadge status={pickString(item.status, "SORTING")} />
      </div>

      <div className="field">
        <label>Status</label>
        <select value={status} onChange={(event) => setStatus(event.target.value)}>
          <option value="SORTING">SORTING</option>
          <option value="PROCESSING">PROCESSING</option>
          <option value="COMPLETED">COMPLETED</option>
        </select>
      </div>

      <div className="inline-metrics">
        <span className="metric-pill">{labelize(item.materialType)}</span>
        <span className="metric-pill">{pickString(item.location, item.facility, "Facility pending")}</span>
      </div>

      <button className="primary-button" onClick={() => void onSave(recyclingId, status)} disabled={busyId === recyclingId}>
        {busyId === recyclingId ? "Saving..." : "Update Recycling"}
      </button>
    </article>
  );
}
