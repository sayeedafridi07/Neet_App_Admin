import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { LayoutGrid } from "lucide-react";
import moment from "moment";
import { useState } from "react";
import toast from "react-hot-toast";
import {
  createApp,
  deleteApp,
  getApps,
  toggleAppStatus,
  updateApp,
} from "../../../services/operations/appAPI";
import CustomButton from "../../common/CustomButton";
import DeleteModal from "../../common/DeleteModal";
import Icon from "../../common/Icon";
import {
  SkeletonRow,
  Table,
  TBody,
  TD,
  TH,
  THead,
  TR,
} from "../../common/Table";
import ToggleSwitch from "../../common/ToggleSwitch";
import { getLanguageLabel } from "./constants";
import ManageAppModal from "./ManageAppModal";

const tableColumns = [
  "SNO",
  "Name",
  "Slug",
  "Exam",
  "Language",
  "Created At",
  "Updated At",
  "Status",
  "Action",
];

function Apps() {
  const queryClient = useQueryClient();
  const [showManageModal, setShowManageModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [selectedItem, setSelectedItem] = useState(null);

  // At most one app per exam and language, so the API returns a plain list
  const {
    data: response,
    isLoading,
    isError,
    refetch,
  } = useQuery({
    queryKey: ["apps"],
    queryFn: getApps,
  });
  const apps = response?.data || [];

  // ─── Add / Edit ───────────────────────────────────────────────────────────
  const openManageModal = (item = null) => {
    setSelectedItem(item);
    setShowManageModal(true);
  };

  const closeManageModal = () => {
    setSelectedItem(null);
    setShowManageModal(false);
  };

  const { mutateAsync: saveAppMutation, isPending: isSaving } = useMutation({
    mutationFn: ({ id, body }) => (id ? updateApp(id, body) : createApp(body)),
    onSuccess: (_, { id }) => {
      toast.success(id ? "App updated successfully" : "App added successfully");
      queryClient.invalidateQueries({ queryKey: ["apps"] });
      // Admins are listed with their apps
      queryClient.invalidateQueries({ queryKey: ["admins"] });
    },
    onError: (error) => {
      toast.error(error?.response?.data?.message || "Could not save app");
    },
  });

  // Returns true on success so the modal knows to close itself
  const handleSaveApp = async (body) => {
    try {
      await saveAppMutation({ id: selectedItem?.id, body });
      return true;
    } catch {
      return false;
    }
  };

  // ─── Status ───────────────────────────────────────────────────────────────
  const {
    mutate: toggleStatusMutation,
    isPending: isTogglingStatus,
    variables: togglingId,
  } = useMutation({
    mutationFn: toggleAppStatus,
    onSuccess: () => {
      toast.success("Status updated successfully");
      return queryClient.invalidateQueries({ queryKey: ["apps"] });
    },
    onError: (error) => {
      toast.error(error?.response?.data?.message || "Could not update status");
    },
  });

  // ─── Delete ───────────────────────────────────────────────────────────────
  const openDeleteModal = (item) => {
    setSelectedItem(item);
    setShowDeleteModal(true);
  };

  const closeDeleteModal = () => {
    setSelectedItem(null);
    setShowDeleteModal(false);
  };

  const { mutate: deleteAppMutation, isPending: isDeleting } = useMutation({
    mutationFn: deleteApp,
    onSuccess: () => {
      toast.success("App deleted successfully");
      closeDeleteModal();
      queryClient.invalidateQueries({ queryKey: ["apps"] });
      // Admins are listed with their apps
      queryClient.invalidateQueries({ queryKey: ["admins"] });
    },
    onError: (error) => {
      toast.error(error?.response?.data?.message || "Could not delete app");
    },
  });

  const handleDeleteApp = () => {
    if (!selectedItem) return;
    deleteAppMutation(selectedItem.id);
  };

  // ─── Render ───────────────────────────────────────────────────────────────
  return (
    <div>
      {/* Header */}
      <div className="mb-8 flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="font-roboto text-text text-xl font-semibold md:text-3xl">
          App Management
        </h1>
        <CustomButton
          title="Add App"
          iconName="Plus"
          onClick={() => openManageModal()}
        />
      </div>

      {/* Table */}
      {isLoading || apps.length > 0 ? (
        <Table>
          <THead>
            <TR>
              {tableColumns.map((column) => (
                <TH key={column}>{column}</TH>
              ))}
            </TR>
          </THead>
          <TBody>
            {isLoading
              ? Array.from({ length: 5 }, (_, i) => (
                  <SkeletonRow key={i} columns={tableColumns.length} />
                ))
              : apps.map((app, index) => (
                  <TR key={app.id}>
                    <TD>{index + 1}</TD>
                    <TD className="text-text text-sm font-medium">
                      {app.name}
                    </TD>
                    <TD className="text-text text-sm">{app.slug}</TD>
                    <TD className="text-text text-sm">{app.exam}</TD>
                    <TD className="text-text text-sm">
                      {getLanguageLabel(app.language)}
                    </TD>
                    <TD className="text-text text-sm">
                      {moment(app.createdAt).format("DD MMM YYYY, hh:mm A")}
                    </TD>
                    <TD className="text-text text-sm">
                      {moment(app.updatedAt).format("DD MMM YYYY, hh:mm A")}
                    </TD>
                    <TD>
                      <ToggleSwitch
                        name={`status-${app.id}`}
                        checked={app.isActive}
                        disabled={isTogglingStatus && togglingId === app.id}
                        onChange={() => toggleStatusMutation(app.id)}
                      />
                    </TD>
                    <TD>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => openManageModal(app)}
                          className="group hover:bg-primary/10 cursor-pointer rounded-full p-2 transition"
                          title="Edit"
                        >
                          <Icon
                            name="Pencil"
                            size={20}
                            className="group-hover:text-primary/80 text-text"
                          />
                        </button>
                        <button
                          onClick={() => openDeleteModal(app)}
                          className="group hover:bg-error/10 cursor-pointer rounded-full p-2 transition"
                          title="Delete"
                        >
                          <Icon
                            name="Trash"
                            size={20}
                            className="text-text group-hover:text-error"
                          />
                        </button>
                      </div>
                    </TD>
                  </TR>
                ))}
          </TBody>
        </Table>
      ) : (
        <div className="flex flex-col items-center justify-center py-10 text-center sm:py-16">
          <LayoutGrid className="text-textMuted mb-3 h-12 w-12 sm:mb-4 sm:h-16 sm:w-16" />
          <h3 className="text-text text-lg font-medium sm:text-xl">
            {isError ? "Could Not Load Apps" : "No Apps Found"}
          </h3>
          <p className="text-textSecondary mt-2 mb-4 max-w-md px-4 text-sm sm:px-0 sm:text-base">
            {isError
              ? "Something went wrong while loading the apps."
              : "There are no apps added in the system yet."}
          </p>
          {isError && (
            <CustomButton title="Try Again" onClick={() => refetch()} />
          )}
        </div>
      )}

      {/* Add / Edit Modal */}
      <ManageAppModal
        isOpen={showManageModal}
        onClose={closeManageModal}
        data={selectedItem}
        loading={isSaving}
        onSubmit={handleSaveApp}
      />

      {/* Delete Modal */}
      <DeleteModal
        isOpen={showDeleteModal}
        onClose={closeDeleteModal}
        onDelete={handleDeleteApp}
        loading={isDeleting}
        title={`Delete App${selectedItem?.name ? `: ${selectedItem.name}` : ""}`}
      >
        Are you sure you want to delete this app? This action cannot be undone.
        Apps that already have data cannot be deleted.
      </DeleteModal>
    </div>
  );
}

export default Apps;
