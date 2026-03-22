type LoadingSpinnerProps = {
  label?: string;
  small?: boolean;
};

export function LoadingSpinner({ label = "Loading", small = false }: LoadingSpinnerProps) {
  return (
    <span className={small ? "loading-spinner small" : "loading-spinner"} aria-label={label} role="status">
      <span className="loading-spinner-ring" />
    </span>
  );
}
