type SectionHeaderProps = {
  title: string;
  description: string;
  action?: JSX.Element | null;
};

export function SectionHeader({ title, description, action }: SectionHeaderProps) {
  return (
    <div className="section-header">
      <div>
        <h3>{title}</h3>
        <p>{description}</p>
      </div>
      {action}
    </div>
  );
}
