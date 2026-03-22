import { labelize, statusTone } from "../../app/utils";

type StatusBadgeProps = {
  status?: string;
};

export function StatusBadge({ status = "UNKNOWN" }: StatusBadgeProps) {
  return <span className={`status-badge ${statusTone(status)}`}>{labelize(status)}</span>;
}
