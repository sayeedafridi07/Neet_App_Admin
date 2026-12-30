import { keepPreviousData, useMutation, useQuery } from "@tanstack/react-query";
import { useState } from "react";
import toast from "react-hot-toast";
import { useSearchParams } from "react-router-dom";
import { getStudentsPerformance } from "../../../services/operations/analyticsAPI";
import { getChapters } from "../../../services/operations/chapterAPI";
import { getClasses } from "../../../services/operations/classAPI";
import { getSubjects } from "../../../services/operations/subjectAPI";
import { downloadCsv, fetchAllRows } from "../../../utils/exportCsv";
import CustomButton from "../../common/CustomButton";
import Dropdown from "../../common/Dropdown";
import FilterTabs from "../../common/FilterTabs";
import Pagination from "../../common/Pagination";
import SearchInput from "../../common/SearchInput";
import AnalyticsOverview from "./AnalyticsOverview";
import {
  DEFAULT_PERIOD,
  exportColumns,
  periodOptions,
  rowsPerPageOptions,
} from "./constants";
import StudentsPerformanceTable from "./StudentsPerformanceTable";

// Sentinel filter value meaning "don't filter on this field"
const ALL = "all";

// Large limits so the filter dropdowns list every option on one page
const OPTIONS_QUERY = { page: 1, limit: 100 };
const CHAPTER_OPTIONS_QUERY = { page: 1, limit: 500 };

const toOptions = (allLabel, items = []) => [
  { id: ALL, value: ALL, label: allLabel },
  ...items.map((item) => ({ id: item.id, value: item.id, label: item.name })),
];

function Analytics() {
  // Filters live in the URL so they survive refresh and can be shared
  const [searchParams, setSearchParams] = useSearchParams();
  const classId = searchParams.get("classId") || undefined;
  const subjectId = searchParams.get("subjectId") || undefined;
  const chapterId = searchParams.get("chapterId") || undefined;
  const periodParam = searchParams.get("period");
  const period = periodOptions.some(({ value }) => value === periodParam)
    ? periodParam
    : DEFAULT_PERIOD;

  const [query, setQuery] = useState({
    page: 1,
    limit: 20,
    search: "",
    sortBy: "accuracy",
    sortOrder: "desc",
  });

  // ─── Filter options ───────────────────────────────────────────────────────
  const { data: classesResponse, isLoading: isClassesLoading } = useQuery({
    queryKey: ["classes", OPTIONS_QUERY],
    queryFn: () => getClasses(OPTIONS_QUERY),
  });
  const { data: subjectsResponse, isLoading: isSubjectsLoading } = useQuery({
    queryKey: ["subjects", OPTIONS_QUERY],
    queryFn: () => getSubjects(OPTIONS_QUERY),
  });
  const { data: chaptersResponse, isLoading: isChaptersLoading } = useQuery({
    queryKey: ["chapters", CHAPTER_OPTIONS_QUERY, classId, subjectId],
    queryFn: () =>
      getChapters({ ...CHAPTER_OPTIONS_QUERY, classId, subjectId }),
  });

  // ─── Performance ──────────────────────────────────────────────────────────
  const performanceQuery = { ...query, period, classId, subjectId, chapterId };
  const {
    data: response,
    isLoading,
    isError,
    isPlaceholderData,
    refetch,
  } = useQuery({
    queryKey: ["analytics", "students", performanceQuery],
    queryFn: () => getStudentsPerformance(performanceQuery),
    // Keeps the page in place while sorting, paging or filtering
    placeholderData: keepPreviousData,
  });
  const { overview, students = [], pagination = {} } = response?.data || {};
  const { total = 0, page = 1, limit = 20, totalPages = 0 } = pagination;

  // ─── Export ───────────────────────────────────────────────────────────────
  const { mutate: exportStudents, isPending: isExporting } = useMutation({
    mutationFn: () =>
      fetchAllRows(async (page) => {
        // Same filters and sorting as the table. The API's max limit is 100.
        const { data } = await getStudentsPerformance({
          ...performanceQuery,
          page,
          limit: 100,
        });
        return { rows: data.students, totalPages: data.pagination.totalPages };
      }),
    onSuccess: (allStudents) => {
      downloadCsv({
        rows: allStudents,
        columns: exportColumns,
        fileName: `student-analytics-${period}`,
      });
      toast.success(`${allStudents.length} students exported`);
    },
    onError: (error) => {
      toast.error(
        error?.response?.data?.message || "Could not export students",
      );
    },
  });

  // ─── Handlers ─────────────────────────────────────────────────────────────
  const updateQuery = (changes) =>
    setQuery((prev) => ({ ...prev, page: 1, ...changes }));

  const setFilter = (name, value) => {
    setSearchParams(
      (prev) => {
        const params = new URLSearchParams(prev);
        if (value) params.set(name, value);
        else params.delete(name);
        // The selected chapter may not belong to the new class or subject
        if (name === "classId" || name === "subjectId") {
          params.delete("chapterId");
        }
        return params;
      },
      { replace: true },
    );
    updateQuery({});
  };

  const handleSelect = (name) => (item) =>
    setFilter(name, item.value === ALL ? undefined : item.value);

  // Same column flips the order; a new one starts with best/latest (or A-Z)
  const handleSort = (sortBy) => {
    const defaultOrder = sortBy === "name" ? "asc" : "desc";
    const flippedOrder = query.sortOrder === "asc" ? "desc" : "asc";
    updateQuery({
      sortBy,
      sortOrder: sortBy === query.sortBy ? flippedOrder : defaultOrder,
    });
  };

  // ─── Render ───────────────────────────────────────────────────────────────
  return (
    <div>
      <div className="mb-8 flex flex-col items-start gap-4 lg:flex-row lg:items-center lg:justify-between">
        <h1 className="font-roboto text-text text-xl font-semibold md:text-3xl">
          Student Analytics
        </h1>
        <FilterTabs
          options={periodOptions}
          selectedFilter={period}
          onFilterChange={(value) => setFilter("period", value)}
          className="max-w-full overflow-x-auto"
        />
      </div>

      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Dropdown
          data={toOptions("All Classes", classesResponse?.data?.classes)}
          searchable
          value={classId || ALL}
          loading={isClassesLoading}
          onSelect={handleSelect("classId")}
        />
        <Dropdown
          data={toOptions("All Subjects", subjectsResponse?.data?.subjects)}
          searchable
          value={subjectId || ALL}
          loading={isSubjectsLoading}
          onSelect={handleSelect("subjectId")}
        />
        <Dropdown
          data={toOptions("All Chapters", chaptersResponse?.data?.chapters)}
          searchable
          value={chapterId || ALL}
          loading={isChaptersLoading}
          onSelect={handleSelect("chapterId")}
        />
      </div>

      {isError ? (
        <div className="flex flex-col items-center py-16 text-center">
          <h2 className="text-text text-lg font-medium">
            Could not load analytics
          </h2>
          <p className="text-textSecondary mt-2 mb-6 text-sm">
            Something went wrong. Please try again.
          </p>
          <CustomButton title="Try Again" onClick={() => refetch()} />
        </div>
      ) : (
        <>
          {overview ? (
            <div
              className={`transition-opacity ${isPlaceholderData ? "opacity-60" : ""}`}
            >
              <AnalyticsOverview overview={overview} />
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {Array.from({ length: 4 }, (_, i) => (
                <div key={i} className="shimmer h-36 rounded-3xl" />
              ))}
              <div className="shimmer h-48 rounded-3xl sm:col-span-2 xl:col-span-4" />
            </div>
          )}

          <div className="mt-8 mb-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <SearchInput
              placeholder="Search by name, phone, city and school..."
              onSearch={(search) => updateQuery({ search })}
              resultCount={query.search && !isPlaceholderData ? total : null}
              className="w-full lg:max-w-xl"
            />
            <CustomButton
              title="Export CSV"
              iconName="Download"
              loading={isExporting}
              disabled={total === 0}
              onClick={() => exportStudents()}
              className="self-start lg:self-auto"
            />
          </div>

          <StudentsPerformanceTable
            students={students}
            isLoading={isLoading}
            isUpdating={isPlaceholderData}
            startIndex={(page - 1) * limit}
            sortBy={query.sortBy}
            sortOrder={query.sortOrder}
            onSort={handleSort}
            isSearching={!!query.search}
          />

          {total > 0 && (
            <div className="mt-6">
              <Pagination
                currentPage={page}
                totalPages={totalPages}
                onPageChange={(page) => updateQuery({ page })}
                rowsPerPage={limit}
                setRowsPerPage={(limit) => updateQuery({ limit })}
                rowsPerPageOptions={rowsPerPageOptions}
                totalRows={total}
              />
            </div>
          )}
        </>
      )}
    </div>
  );
}

export default Analytics;
