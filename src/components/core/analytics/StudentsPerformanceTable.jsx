import moment from "moment";
import Icon from "../../common/Icon";
import {
  EmptyRow,
  SkeletonRow,
  Table,
  TBody,
  TD,
  TH,
  THead,
  TR,
} from "../../common/Table";
import { Users } from "lucide-react";
import { tableColumns } from "./constants";
import LevelBadge from "./LevelBadge";
import { formatNumber, formatPercent } from "./utils";

function SortableHeader({ column, sortBy, sortOrder, onSort }) {
  if (!column.sortBy) return <TH>{column.label}</TH>;

  const isActive = column.sortBy === sortBy;
  const isAscending = sortOrder === "asc";

  return (
    <TH
      aria-sort={
        isActive ? (isAscending ? "ascending" : "descending") : undefined
      }
    >
      <button
        type="button"
        onClick={() => onSort(column.sortBy)}
        className={`hover:text-primary flex cursor-pointer items-center gap-1 uppercase transition ${isActive ? "text-primary" : ""}`}
      >
        {column.label}
        <Icon
          name={
            isActive ? (isAscending ? "ArrowUp" : "ArrowDown") : "ArrowUpDown"
          }
          size={14}
        />
      </button>
    </TH>
  );
}

function StudentsPerformanceTable({
  students,
  isLoading,
  isUpdating,
  startIndex,
  sortBy,
  sortOrder,
  onSort,
  isSearching,
}) {
  return (
    <Table className={`transition-opacity ${isUpdating ? "opacity-60" : ""}`}>
      <THead>
        <TR hover={false}>
          {tableColumns.map((column) => (
            <SortableHeader
              key={column.label}
              column={column}
              sortBy={sortBy}
              sortOrder={sortOrder}
              onSort={onSort}
            />
          ))}
        </TR>
      </THead>
      <TBody>
        {isLoading &&
          Array.from({ length: 5 }, (_, i) => (
            <SkeletonRow key={i} columns={tableColumns.length} />
          ))}

        {!isLoading && students.length === 0 && (
          <EmptyRow
            columns={tableColumns.length}
            icon={Users}
            title={
              isSearching ? "No matching results found" : "No Students Found"
            }
            description={
              isSearching
                ? "No students match your search query. Try different keywords."
                : "There are no students registered in the system yet."
            }
          />
        )}

        {!isLoading &&
          students.map((student, index) => (
            <TR key={student.id}>
              <TD>{startIndex + index + 1}</TD>
              <TD className="text-text text-sm font-medium">
                <div className="flex items-center gap-3">
                  <img
                    src={
                      student.profileImageUrl ||
                      `https://api.dicebear.com/10.x/initial-face/svg?seed=${encodeURIComponent(student.name || "")}`
                    }
                    alt=""
                    className="h-8 w-8 shrink-0 rounded-full object-cover"
                  />
                  <div>
                    <p>{student.name || "Unnamed student"}</p>
                    <p className="text-textSecondary text-xs font-normal">
                      {student.phone}
                      {!student.isActive && " (inactive)"}
                    </p>
                  </div>
                </div>
              </TD>
              <TD>
                <LevelBadge level={student.performanceLevel} />
              </TD>
              <TD className="text-text text-sm font-medium">
                {formatPercent(student.accuracy)}
              </TD>
              <TD className="text-text text-sm">
                {formatNumber(student.averageScore)}
              </TD>
              <TD className="text-text text-sm">
                {formatNumber(student.totalScore)}
              </TD>
              <TD className="text-text text-sm">
                {formatNumber(student.completedAttempts)}
              </TD>
              <TD className="text-text text-sm">
                {formatNumber(student.correctAnswers)}
              </TD>
              <TD className="text-text text-sm">
                {formatNumber(student.wrongAnswers)}
              </TD>
              <TD className="text-text text-sm">
                {formatNumber(student.skippedAnswers)}
              </TD>
              <TD className="text-text text-sm">
                {student.lastAttemptAt
                  ? moment(student.lastAttemptAt).format("DD MMM YYYY, hh:mm A")
                  : "-"}
              </TD>
              <TD className="text-text text-sm">{student.schoolName || "-"}</TD>
              <TD className="text-text text-sm">{student.city || "-"}</TD>
              <TD className="text-text text-sm">{student.targetYear || "-"}</TD>
            </TR>
          ))}
      </TBody>
    </Table>
  );
}

export default StudentsPerformanceTable;
