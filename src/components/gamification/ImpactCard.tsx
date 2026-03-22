import { labelize } from "../../app/utils";

type ImpactCardProps = {
  title: string;
  value: string;
};

export function ImpactCard({ title, value }: ImpactCardProps) {
  return (
    <article className="data-card impact-card">
      <p>{labelize(title)}</p>
      <h4>{value}</h4>
    </article>
  );
}
