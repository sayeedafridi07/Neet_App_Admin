import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import moment from "moment";
import { useState } from "react";
import toast from "react-hot-toast";
import { useDebounce } from "../../../hooks/useDebounce";
import { createNotification } from "../../../services/operations/notificationAPI";
import { getStudents } from "../../../services/operations/studentAPI";
import CustomButton from "../../common/CustomButton";
import CustomInputField from "../../common/CustomInputField";
import Icon from "../../common/Icon";
import Radio from "../../common/Radio";
import {
  BODY_MAX_LENGTH,
  BROADCAST_TOPIC,
  NOTIFICATIONS_QUERY_KEY,
  TITLE_MAX_LENGTH,
} from "./constants";

const initialForm = {
  title: "",
  body: "",
  targetType: "TOPIC",
  student: null, // { id, name, phone }
  imageUrl: "",
  dataRows: [],
  sendMode: "NOW", // NOW | SCHEDULE
  scheduledAt: "", // datetime-local value, admin's local time
};

const RadioOption = ({ checked, label, onSelect }) => (
  <label className="flex cursor-pointer items-center gap-2" onClick={onSelect}>
    <Radio checked={checked} />
    <span className="text-text text-sm">{label}</span>
  </label>
);

// Debounced student search that fills in userId
const StudentPicker = ({ student, onSelect, error }) => {
  const [search, setSearch] = useState("");
  const debounced = useDebounce(search.trim(), 400);

  const { data, isFetching } = useQuery({
    queryKey: ["students", { search: debounced, page: 1, limit: 10 }],
    queryFn: () => getStudents({ search: debounced, page: 1, limit: 10 }),
    enabled: !student && debounced.length > 0,
  });
  const students = data?.data?.users || [];

  if (student) {
    return (
      <div>
        <p className="text-text mb-2 text-sm font-medium">
          Student<span className="text-error"> *</span>
        </p>
        <div className="flex items-center justify-between gap-3 rounded-2xl border border-gray-200 bg-gray-50 px-4 py-3">
          <div>
            <p className="text-text text-sm font-medium">
              {student.name || "-"}
            </p>
            <p className="text-textSecondary text-xs">{student.phone || "-"}</p>
          </div>
          <button
            type="button"
            title="Change student"
            onClick={() => onSelect(null)}
            className="cursor-pointer rounded-full p-2 text-gray-400 transition hover:bg-gray-100 hover:text-gray-700"
          >
            <Icon name="X" size={16} />
          </button>
        </div>
      </div>
    );
  }

  return (
    <div>
      <CustomInputField
        label="Student"
        isMandatory
        leftIconName="Search"
        leftIconStyle="text-textMuted"
        placeholder="Search by name or phone..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        error={error}
      />
      {debounced && (
        <div className="mt-2 max-h-56 overflow-y-auto rounded-2xl border border-gray-200">
          {isFetching ? (
            <p className="text-textSecondary px-4 py-3 text-sm">Searching...</p>
          ) : students.length === 0 ? (
            <p className="text-textSecondary px-4 py-3 text-sm">
              No students found
            </p>
          ) : (
            students.map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => onSelect(s)}
                className="block w-full cursor-pointer border-b border-gray-100 px-4 py-2 text-left last:border-b-0 hover:bg-gray-50"
              >
                <p className="text-text text-sm font-medium">{s.name || "-"}</p>
                <p className="text-textSecondary text-xs">{s.phone || "-"}</p>
              </button>
            ))
          )}
        </div>
      )}
    </div>
  );
};

const ModalContent = ({ onClose }) => {
  const queryClient = useQueryClient();
  const [form, setForm] = useState(initialForm);
  const [errors, setErrors] = useState({});

  const set = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    setErrors((prev) => ({ ...prev, [key]: "" }));
  };

  const { mutate, isPending: loading } = useMutation({
    mutationFn: createNotification,
    onSuccess: (response) => {
      const record = response?.data;
      queryClient.invalidateQueries({ queryKey: NOTIFICATIONS_QUERY_KEY });
      // An immediate send can come back 201 with status FAILED
      if (record?.status === "FAILED") {
        toast.error(
          `Notification failed: ${record.error || "unknown error"}. You can retry it from the list.`,
          { duration: 6000 },
        );
      } else if (record?.status === "SENT" && record?.error) {
        toast(`Sent in-app only: ${record.error}`, {
          icon: "⚠️",
          duration: 6000,
        });
      } else {
        toast.success(response?.message || "Notification sent successfully");
      }
      onClose();
    },
    onError: (error) => {
      const list = error?.response?.data?.error;
      if (error?.response?.status === 400 && Array.isArray(list)) {
        setErrors(
          Object.fromEntries(
            list.map(({ field, message }) => [
              field === "userId" ? "student" : field,
              message,
            ]),
          ),
        );
      }
      if (error?.response?.status === 404) {
        setErrors((prev) => ({ ...prev, student: "User not found" }));
      }
      toast.error(
        error?.response?.data?.message || "Could not send notification",
      );
    },
  });

  const validate = () => {
    const e = {};
    if (!form.title.trim()) e.title = "Title is required";
    if (!form.body.trim()) e.body = "Body is required";
    if (form.targetType === "USER" && !form.student)
      e.student = "Select a student";
    if (form.imageUrl.trim()) {
      try {
        new URL(form.imageUrl.trim());
      } catch {
        e.imageUrl = "Enter a valid URL";
      }
    }
    const keys = form.dataRows.map((r) => r.key.trim());
    if (keys.some((k) => !k)) e.data = "Every data row needs a key";
    else if (new Set(keys).size !== keys.length)
      e.data = "Data keys must be unique";
    else if (keys.includes("notificationId"))
      e.data = "notificationId is added by the server";
    if (form.sendMode === "SCHEDULE") {
      if (!form.scheduledAt) e.scheduledAt = "Pick a date and time";
      else if (new Date(form.scheduledAt) <= new Date())
        e.scheduledAt = "Scheduled time must be in the future";
    }
    return e;
  };

  const handleSubmit = () => {
    const e = validate();
    setErrors(e);
    if (Object.values(e).some(Boolean)) return;

    const payload = {
      title: form.title.trim(),
      body: form.body.trim(),
      targetType: form.targetType,
    };
    if (form.targetType === "TOPIC") payload.topic = BROADCAST_TOPIC;
    else payload.userId = form.student.id;
    if (form.imageUrl.trim()) payload.imageUrl = form.imageUrl.trim();
    if (form.dataRows.length) {
      // Values must be strings
      payload.data = Object.fromEntries(
        form.dataRows.map((r) => [r.key.trim(), String(r.value)]),
      );
    }
    if (form.sendMode === "SCHEDULE") {
      payload.scheduledAt = new Date(form.scheduledAt).toISOString();
    }
    mutate(payload);
  };

  const updateRow = (index, key, value) => {
    setForm((prev) => ({
      ...prev,
      dataRows: prev.dataRows.map((r, i) =>
        i === index ? { ...r, [key]: value } : r,
      ),
    }));
    setErrors((prev) => ({ ...prev, data: "" }));
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm"
      onClick={loading ? undefined : onClose}
    >
      <div
        className="mx-4 max-h-[95vh] w-full max-w-xl overflow-y-auto rounded-2xl bg-white p-4"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-8 flex flex-row items-center justify-between gap-4 border-b border-gray-200 pb-4">
          <h1 className="text-text text-xl font-semibold">New Notification</h1>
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

        <div className="border-primary space-y-4 rounded-lg border p-4 md:p-6">
          <CustomInputField
            label="Title"
            isMandatory
            value={form.title}
            onChange={(e) => set("title", e.target.value)}
            maxLength={TITLE_MAX_LENGTH}
            showLength
            placeholder="e.g. New mock test live!"
            error={errors.title}
          />
          <CustomInputField
            label="Body"
            isMandatory
            multiline
            value={form.body}
            onChange={(e) => set("body", e.target.value)}
            maxLength={BODY_MAX_LENGTH}
            showLength
            placeholder="Notification message..."
            error={errors.body}
          />

          <div>
            <p className="text-text mb-2 text-sm font-medium">
              Audience<span className="text-error"> *</span>
            </p>
            <div className="flex flex-wrap gap-6">
              <RadioOption
                label="All students"
                checked={form.targetType === "TOPIC"}
                onSelect={() => set("targetType", "TOPIC")}
              />
              <RadioOption
                label="Specific student"
                checked={form.targetType === "USER"}
                onSelect={() => set("targetType", "USER")}
              />
            </div>
          </div>

          {form.targetType === "USER" && (
            <StudentPicker
              student={form.student}
              onSelect={(s) => set("student", s)}
              error={errors.student}
            />
          )}

          <CustomInputField
            label="Image URL"
            value={form.imageUrl}
            onChange={(e) => set("imageUrl", e.target.value)}
            placeholder="https://..."
            error={errors.imageUrl}
          />

          {/* Extra data for the app */}
          <div>
            <div className="mb-2 flex items-center justify-between">
              <p className="text-text text-sm font-medium">Data (optional)</p>
              <button
                type="button"
                onClick={() =>
                  set("dataRows", [...form.dataRows, { key: "", value: "" }])
                }
                className="text-primary flex cursor-pointer items-center gap-1 text-sm font-medium"
              >
                <Icon name="Plus" size={14} /> Add row
              </button>
            </div>
            <div className="space-y-2">
              {form.dataRows.map((row, i) => (
                <div key={i} className="flex items-center gap-2">
                  <CustomInputField
                    className="flex-1"
                    placeholder="key (e.g. type)"
                    value={row.key}
                    onChange={(e) => updateRow(i, "key", e.target.value)}
                  />
                  <CustomInputField
                    className="flex-1"
                    placeholder="value"
                    value={row.value}
                    onChange={(e) => updateRow(i, "value", e.target.value)}
                  />
                  <button
                    type="button"
                    title="Remove row"
                    onClick={() =>
                      set(
                        "dataRows",
                        form.dataRows.filter((_, idx) => idx !== i),
                      )
                    }
                    className="cursor-pointer rounded-full p-2 text-gray-400 hover:bg-gray-100 hover:text-red-600"
                  >
                    <Icon name="Trash2" size={16} />
                  </button>
                </div>
              ))}
            </div>
            {errors.data && (
              <p className="text-error mt-1 ml-1 text-xs">{errors.data}</p>
            )}
            {form.dataRows.length > 0 && (
              <p className="text-textMuted mt-1 ml-1 text-xs">
                Agree new <code>type</code> values with the mobile team first.
              </p>
            )}
          </div>

          <div>
            <p className="text-text mb-2 text-sm font-medium">When</p>
            <div className="flex flex-wrap gap-6">
              <RadioOption
                label="Send now"
                checked={form.sendMode === "NOW"}
                onSelect={() => set("sendMode", "NOW")}
              />
              <RadioOption
                label="Schedule"
                checked={form.sendMode === "SCHEDULE"}
                onSelect={() => set("sendMode", "SCHEDULE")}
              />
            </div>
          </div>

          {form.sendMode === "SCHEDULE" && (
            <CustomInputField
              label="Scheduled for (your local time)"
              isMandatory
              type="datetime-local"
              value={form.scheduledAt}
              onChange={(e) => set("scheduledAt", e.target.value)}
              error={errors.scheduledAt}
            />
          )}
          {form.sendMode === "SCHEDULE" &&
            form.scheduledAt &&
            !errors.scheduledAt && (
              <p className="text-textMuted -mt-2 ml-1 text-xs">
                Goes out within about a minute of{" "}
                {moment(form.scheduledAt).format("DD MMM YYYY, hh:mm A")}.
              </p>
            )}
        </div>

        <div className="mt-8 flex flex-row items-center justify-end space-x-4 px-4">
          <CustomButton
            title="Cancel"
            onClick={onClose}
            disabled={loading}
            className="text-primary! border-primary border bg-white"
          />
          <CustomButton
            title={form.sendMode === "SCHEDULE" ? "Schedule" : "Send Now"}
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

const ComposeNotificationModal = ({ open, onClose }) => {
  if (!open) return null;
  return <ModalContent onClose={onClose} />;
};

export default ComposeNotificationModal;
