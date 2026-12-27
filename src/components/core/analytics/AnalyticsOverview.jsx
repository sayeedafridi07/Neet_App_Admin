import ChartCard from "../charts/ChartCard";
import { performanceLevels } from "./constants";
import LevelBadge from "./LevelBadge";
import { formatNumber, formatPercent } from "./utils";

function StatCard({ title, value, subText, badge }) {
  return (
    <div className="flex flex-col justify-between rounded-3xl border border-gray-100 bg-white p-5 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-text text-base font-semibold">{title}</h2>
        {badge}
      </div>
      <p className="text-primary my-2 text-4xl font-bold tracking-tight">
        {value}
      </p>
      <span className="text-textSecondary text-xs font-medium">{subText}</span>
    </div>
  );
}

function AnalyticsOverview({ overview }) {
  const { distribution = {}, totalStudents = 0 } = overview;

  const levels = Object.values(performanceLevels).map((level) => {
    const count = distribution[level.key] ?? 0;
    return {
      ...level,
      count,
      share: totalStudents ? (count / totalStudents) * 100 : 0,
    };
  });

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Participation"
          value={formatPercent(overview.participationRate)}
          subText={`${formatNumber(overview.participatingStudents)} of ${formatNumber(totalStudents)} students`}
        />
        <StatCard
          title="Accuracy"
          value={formatPercent(overview.accuracy)}
          subText={`${formatNumber(overview.correctAnswers)} correct, ${formatNumber(overview.wrongAnswers)} wrong`}
          badge={<LevelBadge level={overview.performanceLevel} />}
        />
        <StatCard
          title="Average Score"
          value={formatNumber(overview.averageScore)}
          subText={`Marks per quiz, across ${formatNumber(overview.completedAttempts)} completed`}
        />
        <StatCard
          title="Questions Answered"
          value={formatNumber(overview.attemptedQuestions)}
          subText={`${formatNumber(overview.skippedAnswers)} skipped of ${formatNumber(overview.totalQuestions)}`}
        />
      </div>

      <ChartCard title="Students by Performance Level">
        {/* The list below carries the same numbers as text */}
        <div
          aria-hidden="true"
          className="flex h-4 gap-0.5 overflow-hidden rounded-full bg-gray-50"
        >
          {levels
            .filter(({ count }) => count > 0)
            .map(({ key, label, bar, count, share }) => (
              <div
                key={key}
                title={`${label}: ${count}`}
                className={`min-w-1 ${bar}`}
                style={{ width: `${share}%` }}
              />
            ))}
        </div>
        <ul className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {levels.map(({ key, label, hint, bar, count, share }) => (
            <li key={key}>
              <div className="flex items-center gap-2">
                <span className={`size-2.5 shrink-0 rounded-full ${bar}`} />
                <span className="text-text text-sm font-medium">{label}</span>
              </div>
              <p className="text-text mt-1 text-xl font-bold">
                {formatNumber(count)}
                <span className="text-textSecondary ml-2 text-sm font-medium">
                  {Math.round(share)}%
                </span>
              </p>
              <p className="text-textSecondary text-xs">{hint}</p>
            </li>
          ))}
        </ul>
      </ChartCard>
    </div>
  );
}

export default AnalyticsOverview;
