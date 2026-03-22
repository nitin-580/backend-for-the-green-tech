type StatCardProps = {
  title: string;
  value: string;
  meta: string;
};

export function StatCard({ title, value, meta }: StatCardProps) {
  return (
    <article className="stat-card">
      <div className="stat-label">{title}</div>
      <div className="stat-value">{value}</div>
      <div className="stat-meta">{meta}</div>
    </article>
  );
}
