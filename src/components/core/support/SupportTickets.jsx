import { useQuery } from "@tanstack/react-query";
import { LifeBuoy, Search } from "lucide-react";
import moment from "moment";
import { useState } from "react";
import { getSupportTickets } from "../../../services/operations/supportAPI";
import Dropdown from "../../common/Dropdown";
import Icon from "../../common/Icon";
import Pagination from "../../common/Pagination";
import SearchInput from "../../common/SearchInput";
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
import {
  categoryFilterOptions,
  categoryLabels,
  statusFilterOptions,
  SUPPORT_TICKETS_QUERY_KEY,
} from "./constants";
import StatusBadge from "./StatusBadge";
import TicketModal from "./TicketModal";

const tableColumns = [
  "SNO",
  "Ticket ID",
  "Student",
  "Category",
  "Message",
  "Status",
  "Replied",
  "Created At",
  "Updated At",
  "Actions",
];

function SupportTickets() {
  const [query, setQuery] = useState({
    page: 1,
    limit: 20,
    category: "",
    status: "",
    search: "",
  });
  const [selectedId, setSelectedId] = useState(null);
  // SearchInput keeps its own state; bumping the key remounts (clears) it
  const [searchKey, setSearchKey] = useState(0);

  // "All" is "" — leave it out entirely, the server rejects empty params
  const params = Object.fromEntries(
    Object.entries(query).filter(([, v]) => v !== ""),
  );
  const { data: response, isLoading } = useQuery({
    queryKey: [...SUPPORT_TICKETS_QUERY_KEY, params],
    queryFn: () => getSupportTickets(params),
  });
  const { tickets = [], pagination = {} } = response?.data || {};
  const { total = 0, page = 1, limit = 20, totalPages = 0 } = pagination;

  const selectedTicket = tickets.find((t) => t.id === selectedId) || null;
  const isFiltered = query.category || query.status || query.search;

  const setFilter = (key) => (item) =>
    setQuery((prev) => ({ ...prev, page: 1, [key]: item?.value || "" }));

  const tableHead = (
    <THead>
      <TR>
        {tableColumns.map((column, index) => (
          <TH key={index}>{column}</TH>
        ))}
      </TR>
    </THead>
  );

  return (
    <div>
      <h1 className="font-roboto text-text mb-6 text-xl font-semibold md:text-3xl">
        Support Tickets
      </h1>

      {/* Filters */}
      <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-center">
        <SearchInput
          key={searchKey}
          placeholder="Search by ticket ID..."
          onSearch={(value) =>
            setQuery((prev) => ({ ...prev, page: 1, search: value.trim() }))
          }
          resultCount={query.search && !isLoading ? total : null}
          className="w-full lg:max-w-xl"
        />
        <div className="flex-1" />
        <div className="w-full sm:w-56">
          <Dropdown
            data={categoryFilterOptions}
            value={query.category}
            onSelect={setFilter("category")}
          />
        </div>
        <div className="w-full sm:w-56">
          <Dropdown
            data={statusFilterOptions}
            value={query.status}
            onSelect={setFilter("status")}
          />
        </div>
      </div>

      {/* Table */}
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
      ) : tickets.length > 0 ? (
        <>
          <Table>
            {tableHead}
            <TBody>
              {tickets.map((ticket, index) => (
                <TR key={ticket.id}>
                  <TD>{(page - 1) * limit + index + 1}</TD>
                  <TD className="text-text font-mono text-xs whitespace-nowrap">
                    {ticket.id}
                  </TD>
                  <TD className="text-text text-sm">
                    <p className="font-medium">{ticket.user?.name || "-"}</p>
                    <p className="text-textSecondary text-xs">
                      {ticket.user?.phone || "-"}
                    </p>
                  </TD>
                  <TD className="text-text text-sm">
                    {categoryLabels[ticket.category] || ticket.category}
                  </TD>
                  <TD className="text-text text-sm">
                    <textarea
                      readOnly
                      rows={3}
                      value={ticket.message}
                      className="text-text min-h-16 w-64 resize-y rounded-lg border border-gray-200 bg-gray-50 px-3 py-2 text-sm outline-none"
                    />
                  </TD>
                  <TD>
                    <StatusBadge status={ticket.status} />
                  </TD>
                  <TD className="text-text text-sm">
                    {ticket.adminReply ? "Yes" : "No"}
                  </TD>
                  <TD className="text-text text-sm">
                    {moment(ticket.createdAt).format("DD MMM YYYY, hh:mm A")}
                  </TD>
                  <TD className="text-text text-sm">
                    {moment(ticket.updatedAt).format("DD MMM YYYY, hh:mm A")}
                  </TD>
                  <TD>
                    <button
                      onClick={() => setSelectedId(ticket.id)}
                      className="group hover:bg-primary/10 cursor-pointer rounded-full p-2 transition"
                      title="View Ticket"
                    >
                      <Icon
                        name="Eye"
                        size={20}
                        className="group-hover:text-primary/80 text-text"
                      />
                    </button>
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
              title="No matching tickets"
              description="No support tickets match your filters."
              action={
                <button
                  onClick={() => {
                    setQuery((prev) => ({
                      ...prev,
                      page: 1,
                      category: "",
                      status: "",
                      search: "",
                    }));
                    setSearchKey((k) => k + 1);
                  }}
                  className="bg-primary hover:bg-opacity-90 cursor-pointer rounded-full px-6 py-2 font-medium text-white transition"
                >
                  Clear Filters
                </button>
              }
            />
          ) : (
            <>
              <LifeBuoy className="text-textMuted mb-3 h-12 w-12 sm:mb-4 sm:h-16 sm:w-16" />
              <h3 className="text-text text-lg font-medium sm:text-xl">
                No Support Tickets
              </h3>
              <p className="text-textSecondary mt-2 max-w-md px-4 text-sm sm:px-0 sm:text-base">
                Support requests from students will appear here.
              </p>
            </>
          )}
        </div>
      )}

      <TicketModal
        ticket={selectedTicket}
        onClose={() => setSelectedId(null)}
      />
    </div>
  );
}

export default SupportTickets;
