import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Bell, Search } from "lucide-react";
import moment from "moment";
import { useState } from "react";
import toast from "react-hot-toast";
import {
  cancelNotification,
  getNotifications,
  retryNotification,
} from "../../../services/operations/notificationAPI";
import CustomButton from "../../common/CustomButton";
import Dropdown from "../../common/Dropdown";
import FilterTabs from "../../common/FilterTabs";
import Pagination from "../../common/Pagination";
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
import CancelNotificationModal from "./CancelNotificationModal";
import ComposeNotificationModal from "./ComposeNotificationModal";
import {
  DATE_FORMAT,
  NOTIFICATIONS_QUERY_KEY,
  statusTabs,
  targetFilterOptions,
} from "./constants";
import StatusBadge from "./StatusBadge";

const tableColumns = [
  "SNO",
  "Title",
  "Audience",
  "Status",
  "Scheduled For",
  "Sent At",
  "Read By",
  "Created At",
  "Actions",
];

const formatDate = (value) => (value ? moment(value).format(DATE_FORMAT) : "-");

function Notifications() {
  const queryClient = useQueryClient();
  const [query, setQuery] = useState({
    page: 1,
    limit: 20,
    status: "",
    targetType: "",
  });
  const [composeOpen, setComposeOpen] = useState(false);
  // The scheduled notification waiting for cancel confirmation
  const [cancelTarget, setCancelTarget] = useState(null);

  const params = Object.fromEntries(
    Object.entries(query).filter(([, v]) => v !== ""),
  );
  const { data: response, isLoading } = useQuery({
    queryKey: [...NOTIFICATIONS_QUERY_KEY, params],
    queryFn: () => getNotifications(params),
  });
  const { notifications = [], pagination = {} } = response?.data || {};
  const { total = 0, page = 1, limit = 20, totalPages = 0 } = pagination;
  const isFiltered = query.status || query.targetType;

  const onActionError = (fallback) => (error) => {
    queryClient.invalidateQueries({ queryKey: NOTIFICATIONS_QUERY_KEY });
    toast.error(error?.response?.data?.message || fallback);
  };

  const cancelMutation = useMutation({
    mutationFn: cancelNotification,
    onSuccess: (res) => {
      toast.success(res?.message || "Notification cancelled");
      setCancelTarget(null);
      queryClient.invalidateQueries({ queryKey: NOTIFICATIONS_QUERY_KEY });
    },
    onError: (error) => {
      setCancelTarget(null);
      onActionError("Could not cancel notification")(error);
    },
  });

  const retryMutation = useMutation({
    mutationFn: retryNotification,
    onSuccess: (res) => {
      // The retry itself can fail
      if (res?.data?.status === "FAILED") {
        toast.error(`Retry failed: ${res.data.error || "unknown error"}`);
      } else {
        toast.success(res?.message || "Notification sent");
      }
      queryClient.invalidateQueries({ queryKey: NOTIFICATIONS_QUERY_KEY });
    },
    onError: onActionError("Could not retry notification"),
  });

  const handleCancel = (n) => setCancelTarget(n);

  const busyId =
    (cancelMutation.isPending && cancelMutation.variables) ||
    (retryMutation.isPending && retryMutation.variables) ||
    null;

  const tableHead = (
    <THead>
      <TR>
        {tableColumns.map((column) => (
          <TH key={column}>{column}</TH>
        ))}
      </TR>
    </THead>
  );

  return (
    <div>
      <div className="mb-6 flex flex-row items-center justify-between gap-4">
        <h1 className="font-roboto text-text text-xl font-semibold md:text-3xl">
          Notification Management
        </h1>
        <CustomButton
          title="New Notification"
          onClick={() => setComposeOpen(true)}
          className="bg-primary! border-primary! border"
        />
      </div>

      {/* Filters */}
      <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-center">
        <FilterTabs
          options={statusTabs}
          selectedFilter={query.status}
          onFilterChange={(status) =>
            setQuery((prev) => ({ ...prev, page: 1, status }))
          }
          className="max-w-full overflow-x-auto"
        />
        <div className="flex-1" />
        <div className="w-full sm:w-56">
          <Dropdown
            data={targetFilterOptions}
            value={query.targetType}
            onSelect={(item) =>
              setQuery((prev) => ({
                ...prev,
                page: 1,
                targetType: item?.value || "",
              }))
            }
          />
        </div>
      </div>

      {isLoading ? (
        <Table>
          {tableHead}
          <TBody>
            {Array(5)
              .fill()
              .map((_, i) => (
                <SkeletonRow key={i} columns={tableColumns.length} />
              ))}
          </TBody>
        </Table>
      ) : notifications.length > 0 ? (
        <>
          <Table>
            {tableHead}
            <TBody>
              {notifications.map((n, index) => (
                <TR key={n.id}>
                  <TD>{(page - 1) * limit + index + 1}</TD>
                  <TD className="text-text max-w-xs text-sm">
                    <p className="font-medium">{n.title}</p>
                    <p
                      className="text-textSecondary line-clamp-2 text-xs"
                      title={n.body}
                    >
                      {n.body}
                    </p>
                  </TD>
                  <TD className="text-text text-sm whitespace-nowrap">
                    {n.targetType === "TOPIC" ? (
                      "All students"
                    ) : (
                      <>
                        <p className="font-medium">{n.user?.name || "-"}</p>
                        <p className="text-textSecondary text-xs">
                          {n.user?.phone || "-"}
                        </p>
                      </>
                    )}
                  </TD>
                  <TD>
                    <StatusBadge status={n.status} error={n.error} />
                  </TD>
                  <TD className="text-text text-sm whitespace-nowrap">
                    {formatDate(n.scheduledAt)}
                  </TD>
                  <TD className="text-text text-sm whitespace-nowrap">
                    {formatDate(n.sentAt)}
                  </TD>
                  <TD className="text-text text-sm">{n._count?.reads ?? 0}</TD>
                  <TD className="text-text text-sm whitespace-nowrap">
                    {formatDate(n.createdAt)}
                  </TD>
                  <TD className="text-sm whitespace-nowrap">
                    {n.status === "SCHEDULED" && (
                      <button
                        type="button"
                        disabled={busyId === n.id}
                        onClick={() => handleCancel(n)}
                        className="cursor-pointer rounded-full border border-red-200 px-3 py-1 text-xs font-medium text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        {busyId === n.id ? "Cancelling..." : "Cancel"}
                      </button>
                    )}
                    {n.status === "FAILED" && (
                      <button
                        type="button"
                        disabled={busyId === n.id}
                        onClick={() => retryMutation.mutate(n.id)}
                        className="border-primary text-primary hover:bg-primary/10 cursor-pointer rounded-full border px-3 py-1 text-xs font-medium transition disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        {busyId === n.id ? "Retrying..." : "Retry"}
                      </button>
                    )}
                    {n.status !== "SCHEDULED" && n.status !== "FAILED" && (
                      <span className="text-textMuted">-</span>
                    )}
                  </TD>
                </TR>
              ))}
            </TBody>
          </Table>

          {total > 0 && (
            <div className="mt-6">
              <Pagination
                currentPage={page}
                totalPages={totalPages}
                onPageChange={(page) => setQuery((prev) => ({ ...prev, page }))}
                rowsPerPage={limit}
                setRowsPerPage={(limit) =>
                  setQuery((prev) => ({ ...prev, page: 1, limit }))
                }
                totalRows={total}
              />
            </div>
          )}
        </>
      ) : (
        <div className="flex flex-col items-center justify-center py-10 text-center sm:py-16">
          {isFiltered ? (
            <EmptyRow
              columns={tableColumns.length}
              icon={Search}
              title="No matching notifications"
              description="No notifications match your filters."
              action={
                <button
                  onClick={() =>
                    setQuery((prev) => ({
                      ...prev,
                      page: 1,
                      status: "",
                      targetType: "",
                    }))
                  }
                  className="bg-primary hover:bg-opacity-90 cursor-pointer rounded-full px-6 py-2 font-medium text-white transition"
                >
                  Clear Filters
                </button>
              }
            />
          ) : (
            <>
              <Bell className="text-textMuted mb-3 h-12 w-12 sm:mb-4 sm:h-16 sm:w-16" />
              <h3 className="text-text text-lg font-medium sm:text-xl">
                No Notifications
              </h3>
              <p className="text-textSecondary mt-2 max-w-md px-4 text-sm sm:px-0 sm:text-base">
                Notifications you send or schedule will appear here.
              </p>
            </>
          )}
        </div>
      )}

      <CancelNotificationModal
        notification={cancelTarget}
        onClose={() => setCancelTarget(null)}
        onConfirm={() => cancelMutation.mutate(cancelTarget.id)}
        loading={cancelMutation.isPending}
      />

      <ComposeNotificationModal
        open={composeOpen}
        onClose={() => setComposeOpen(false)}
      />
    </div>
  );
}

export default Notifications;
