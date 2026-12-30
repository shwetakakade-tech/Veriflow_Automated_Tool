import type { JenkinsBuild, TestStatus } from "../types/qa";

interface StatusBadgeProps {
  status: TestStatus | JenkinsBuild["status"];
}

export function StatusBadge({ status }: StatusBadgeProps) {
  let colorClasses = "bg-light-surface-container-high text-light-on-surface border border-light-outline-variant";

  if (status === "Passed" || status === "Ready") {
    colorClasses = "bg-light-primary-container text-light-on-primary-container";
  } else if (status === "AI Draft" || status === "Running") {
    colorClasses = "bg-warning text-on-warning";
  } else if (status === "Failed") {
    colorClasses = "bg-light-error-container text-light-on-error-container";
  }

  return (
    <span
      role="status"
      className={`shrink-0 inline-flex items-center px-gutter-sm py-0.5 rounded-full font-label text-label-sm whitespace-nowrap ${colorClasses}`}
    >
      {status}
    </span>
  );
}
