type ReadinessSignalProps = {
  className?: string;
  barClassName?: string;
};

export function ReadinessSignal({
  className = "",
  barClassName = "bg-emerald-400"
}: ReadinessSignalProps) {
  return (
    <span
      aria-hidden="true"
      className={`inline-flex h-5 items-end gap-0.5 ${className}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${barClassName}`} />
      <span className={`h-2.5 w-1.5 rounded-full ${barClassName}`} />
      <span className={`h-3.5 w-1.5 rounded-full ${barClassName}`} />
      <span className={`h-5 w-1.5 rounded-full ${barClassName}`} />
    </span>
  );
}

