import { LoadingSpinner } from "./LoadingSpinner";

type PanelStateProps = {
  title: string;
  description: string;
  loading?: boolean;
};

export function PanelState({ title, description, loading = false }: PanelStateProps) {
  return (
    <div className="panel-state">
      {loading ? <LoadingSpinner label={title} /> : null}
      <h4>{title}</h4>
      <p>{description}</p>
    </div>
  );
}
