import CustomButton from "../../common/CustomButton";
import Icon from "../../common/Icon";

// Asks the admin to confirm before a scheduled notification is cancelled.
// Same layout as DeleteModal, worded for cancelling.
const CancelNotificationModal = ({
  notification,
  onClose,
  onConfirm,
  loading,
}) => {
  // Only shown while a notification is picked for cancelling
  if (!notification) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm"
      onClick={loading ? undefined : onClose}
    >
      <div
        className="mx-4 w-full max-w-md rounded-3xl bg-white p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex flex-col items-center justify-center">
          <div className="bg-error/20 mb-4 flex size-16 items-center justify-center rounded-full">
            <Icon name="BellOff" className="text-error size-8" />
          </div>
          <h3 className="mb-2 text-center text-xl font-semibold text-gray-900">
            Cancel Scheduled Notification
          </h3>
          <p className="mb-6 text-center text-sm text-gray-500">
            Are you sure you want to cancel{" "}
            <span className="font-semibold text-gray-700">
              "{notification.title}"
            </span>
            ? It will not be sent. This action cannot be undone.
          </p>
        </div>

        <div className="mt-2 flex flex-row items-center justify-center space-x-4">
          <CustomButton
            title="Keep It"
            className="!text-primary border-primary flex-1 border bg-transparent py-2"
            onClick={onClose}
            disabled={loading}
          />
          <CustomButton
            title="Cancel Notification"
            className="!bg-error !border-error flex-1 border py-3"
            onClick={onConfirm}
            loading={loading}
            disabled={loading}
          />
        </div>
      </div>
    </div>
  );
};

export default CancelNotificationModal;
