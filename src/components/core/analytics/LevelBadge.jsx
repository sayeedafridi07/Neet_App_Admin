import { performanceLevels } from "./constants";

function LevelBadge({ level }) {
  const { label, badge, hint } = performanceLevels[level] || {};

  return (
    <span
      title={hint}
      className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold whitespace-nowrap ${badge || "bg-gray-100 text-gray-500"}`}
    >
      {label || level || "-"}
    </span>
  );
}

export default LevelBadge;
