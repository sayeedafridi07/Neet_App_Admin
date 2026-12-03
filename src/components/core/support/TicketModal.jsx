import moment from "moment";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import toast from "react-hot-toast";
import CustomButton from "../../common/CustomButton";
import CustomInputField from "../../common/CustomInputField";
import Dropdown from "../../common/Dropdown";
import Icon from "../../common/Icon";
import { updateSupportTicket } from "../../../services/operations/supportAPI";
import {
  categoryLabels,
  REPLY_MAX_LENGTH,
  statusOptions,
  SUPPORT_TICKETS_QUERY_KEY,
} from "./constants";
import StatusBadge from "./StatusBadge";

const InfoItem = ({ label, children }) => (
  <div>
    <p className="text-textSecondary mb-1 text-xs">{label}</p>
    <p className="text-text text-sm font-medium">{children}</p>
  </div>
);

// ~~~~~~~~~~~~~~~~~~~~~~~~~~~~ Form Component ~~~~~~~~~~~~~~~~~~~~~~~~~~~~
const Form = ({ ticket, formData, setFormData, errors, setErrors }) => {
  const copyId = async () => {
    try {
      await navigator.clipboard.writeText(ticket.id);
      toast.success("Ticket ID copied");
    } catch {
      toast.error("Could not copy ticket ID");
    }
  };

  return (
    <div className="border-primary rounded-lg border p-4 md:p-6">
      <div className="space-y-4">
        {/* Ticket ID — the primary identifier */}
        <div>
          <p className="text-text mb-2 text-sm font-medium">Ticket ID</p>
          <div className="flex items-center justify-between gap-3 rounded-2xl border border-gray-200 bg-gray-50 px-4 py-3">
            <span className="text-text font-mono text-sm font-semibold break-all">
              {ticket.id}
            </span>
            <button
              type="button"
              onClick={copyId}
              title="Copy Ticket ID"
              className="group hover:bg-primary/10 shrink-0 cursor-pointer rounded-full p-2 transition"
            >
              <Icon
                name="Copy"
                size={16}
                className="group-hover:text-primary/80 text-text"
              />
            </button>
          </div>
        </div>

        {/* Status badge + dates */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <p className="text-textSecondary mb-1 text-xs">Current Status</p>
            <StatusBadge status={ticket.status} />
          </div>
          <InfoItem label="Created At">
            {moment(ticket.createdAt).format("DD MMM YYYY, hh:mm A")}
          </InfoItem>
          <InfoItem label="Updated At">
            {moment(ticket.updatedAt).format("DD MMM YYYY, hh:mm A")}
          </InfoItem>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <InfoItem label="Student">{ticket.user?.name || "-"}</InfoItem>
          <InfoItem label="Phone">{ticket.user?.phone || "-"}</InfoItem>
          <InfoItem label="Category">
            {categoryLabels[ticket.category] || ticket.category}
          </InfoItem>
        </div>

        <CustomInputField
          label="User Message"
          name="message"
          multiline
          value={ticket.message}
          disabled
        />

        <Dropdown
          label="Status"
          isMandatory
          data={statusOptions}
          value={formData.status}
          onSelect={(item) => {
            setFormData((prev) => ({
              ...prev,
              status: item?.value || ticket.status,
            }));
            setErrors((prev) => ({ ...prev, status: "" }));
          }}
          error={errors.status}
        />

        <CustomInputField
          label="Reply"
          name="adminReply"
          multiline
          value={formData.adminReply}
          onChange={(e) => {
            setFormData((prev) => ({ ...prev, adminReply: e.target.value }));
            setErrors((prev) => ({ ...prev, adminReply: "" }));
          }}
          maxLength={REPLY_MAX_LENGTH}
          placeholder="Write a reply to the student..."
          error={errors.adminReply}
          showLength
        />
        {ticket.repliedAt && (
          <p className="text-textSecondary -mt-2 text-xs">
            Last replied on{" "}
            {moment(ticket.repliedAt).format("DD MMM YYYY, hh:mm A")}
          </p>
        )}
      </div>
    </div>
  );
};

// Mounted only while open (keyed by ticket id), so form state starts fresh
const ModalContent = ({ ticket, onClose }) => {
  const queryClient = useQueryClient();

  const [formData, setFormData] = useState(() => ({
    status: ticket.status,
    adminReply: ticket.adminReply || "",
  }));
  const [errors, setErrors] = useState({});

  const { mutate: updateTicketMutation, isPending: loading } = useMutation({
    mutationFn: ({ id, payload }) => updateSupportTicket(id, payload),
    onSuccess: (response) => {
      toast.success(response?.message || "Ticket updated successfully");
      queryClient.invalidateQueries({ queryKey: SUPPORT_TICKETS_QUERY_KEY });
      onClose();
    },
    onError: (error) => {
      // 400 validation errors come back as [{ field, message }]
      const list = error?.response?.data?.error;
      if (error?.response?.status === 400 && Array.isArray(list)) {
        setErrors(
          Object.fromEntries(
            list.map(({ field, message }) => [field, message]),
          ),
        );
      }
      if (error?.response?.status === 404) onClose();
      toast.error(error?.response?.data?.message || "Could not update ticket");
    },
  });

  const handleSubmit = () => {
    const reply = formData.adminReply.trim();
    if (reply.length > REPLY_MAX_LENGTH) {
      setErrors({
        adminReply: `Reply must be at most ${REPLY_MAX_LENGTH} characters`,
      });
      return;
    }
    setErrors({});

    // status is always required; adminReply only when present and changed
    const payload = { status: formData.status };
    if (reply && reply !== (ticket.adminReply || "")) {
      payload.adminReply = reply;
    }

    updateTicketMutation({ id: ticket.id, payload });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm"
      onClick={loading ? undefined : onClose}
    >
      {/* Modal content box */}
      <div
        className="mx-4 max-h-[95vh] w-full max-w-xl overflow-y-auto rounded-2xl bg-white p-4"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-8 flex flex-row items-center justify-between gap-4 border-b border-gray-200 pb-4">
          <h1 className="text-text text-xl font-semibold">Support Ticket</h1>
          <button
            type="button"
            aria-label="Close"
            onClick={onClose}
            disabled={loading}
            className="cursor-pointer rounded-full p-2 text-gray-400 transition-all hover:bg-gray-100 hover:text-gray-700"
          >
            <Icon name="X" size={18} />
          </button>
        </div>

        <Form
          ticket={ticket}
          formData={formData}
          setFormData={setFormData}
          errors={errors}
          setErrors={setErrors}
        />

        <div className="mt-8 flex flex-row items-center justify-end space-x-4 px-4">
          <CustomButton
            title="Cancel"
            onClick={onClose}
            disabled={loading}
            className="text-primary! border-primary border bg-white"
          />
          <CustomButton
            title="Update"
            disabled={loading}
            loading={loading}
            onClick={handleSubmit}
            className="bg-primary! border-primary! border"
          />
        </div>
      </div>
    </div>
  );
};

const TicketModal = ({ ticket, ...props }) => {
  if (!ticket) return null;
  return <ModalContent key={ticket.id} ticket={ticket} {...props} />;
};

export default TicketModal;
