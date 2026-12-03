import { statusLabels, statusStyles } from "./constants";

function StatusBadge({ status }) {
  return (
    <span
      className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold whitespace-nowrap ${statusStyles[status] || "bg-gray-100 text-gray-500"}`}
    >
      {statusLabels[status] || status}
    </span>
  );
}

export default StatusBadge;
