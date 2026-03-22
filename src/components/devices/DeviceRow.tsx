import { useState } from "react";
import { labelize, pickString } from "../../app/utils";
import { StatusBadge } from "../shared/StatusBadge";

type DeviceRowProps = {
  device: Record<string, unknown>;
  busyId: string;
  inspectId: string;
  canUpdateStatus: boolean;
  onInspect: (deviceId: string) => Promise<void>;
  onUpdateStatus: (deviceId: string, status: string) => Promise<void>;
};

export function DeviceRow({ device, busyId, inspectId, canUpdateStatus, onInspect, onUpdateStatus }: DeviceRowProps) {
  const deviceId = pickString(device.id, device._id);
  const [status, setStatus] = useState(pickString(device.status, "SUBMITTED"));

  return (
    <tr>
      <td>{pickString(device.brand)}</td>
      <td>{pickString(device.model)}</td>
      <td>
        <StatusBadge status={pickString(device.status, "SUBMITTED")} />
      </td>
      <td>{labelize(device.category)}</td>
      <td>
        <div className="button-row">
          {canUpdateStatus ? (
            <>
              <select value={status} onChange={(event) => setStatus(event.target.value)}>
                <option value="SUBMITTED">SUBMITTED</option>
                <option value="ACCEPTED">ACCEPTED</option>
                <option value="PICKED_UP">PICKED_UP</option>
                <option value="REPAIR">REPAIR</option>
                <option value="RECYCLED">RECYCLED</option>
                <option value="VERIFIED">VERIFIED</option>
              </select>
              <button className="secondary-button" onClick={() => void onUpdateStatus(deviceId, status)} disabled={busyId === deviceId}>
                {busyId === deviceId ? "Saving..." : "Update"}
              </button>
            </>
          ) : null}
          <button className="ghost-button" onClick={() => void onInspect(deviceId)} disabled={inspectId === deviceId}>
            {inspectId === deviceId ? "Loading..." : "Inspect"}
          </button>
        </div>
      </td>
    </tr>
  );
}
