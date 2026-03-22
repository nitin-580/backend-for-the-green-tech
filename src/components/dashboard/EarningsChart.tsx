import { extractArray, formatCurrency, formatNumber, pickNumber, pickString } from "../../app/utils";
import { PanelState } from "../shared/PanelState";

type EarningsChartProps = {
  data: unknown;
  title?: string;
  description?: string;
  type?: "currency" | "number";
  emptyTitle?: string;
  emptyDescription?: string;
};

export function EarningsChart({
  data,
  title = "Earnings Trend",
  description = "Live trend from the backend.",
  type = "currency",
  emptyTitle = "No chart data",
  emptyDescription = "Data will appear here once the backend sends chart points."
}: EarningsChartProps) {
  const points = extractArray(data).map((entry, index) => {
    const record = entry as Record<string, unknown>;

    return {
      id: pickString(record.id, index + 1),
      label: pickString(record.label, record.day, record.date, `D${index + 1}`),
      value: pickNumber(record.value, record.amount, record.earnings, record.total)
    };
  });

  const maxValue = Math.max(...points.map((item) => item.value), 1);
  const formatValue = (value: number) => (type === "currency" ? formatCurrency(value) : formatNumber(value));

  if (!points.length) {
    return <PanelState title={emptyTitle} description={emptyDescription} />;
  }

  return (
    <div className="chart-card">
      <div className="section-header">
        <div>
          <h3>{title}</h3>
          <p>{description}</p>
        </div>
      </div>

      <div className="chart-bars">
        {points.map((point) => (
          <div className="chart-bar" key={point.id}>
            <div className="chart-value">{formatValue(point.value)}</div>
            <div className="chart-column" style={{ height: `${Math.max((point.value / maxValue) * 100, 12)}%` }} />
            <div className="chart-label">{point.label}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
