import { statusLabels, statusStyles } from "./constants";

// A SENT notification with an error was delivered in-app only (push skipped)
function StatusBadge({ status, error }) {
  if (status === "SENT" && error) {
    return (
      <span
        title={error}
        className="inline-flex rounded-full border border-amber-200 bg-amber-50 px-2.5 py-1 text-xs font-semibold whitespace-nowrap text-amber-700"
      >
        In-app only
      </span>
    );
  }
  return (
    <span
      title={status === "FAILED" ? error || undefined : undefined}
      className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold whitespace-nowrap ${statusStyles[status] || "bg-gray-100 text-gray-500"}`}
    >
      {statusLabels[status] || status}
    </span>
  );
}

export default StatusBadge;
