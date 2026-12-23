import { useState } from "react";
import toast from "react-hot-toast";
import { createAppSchema, updateAppSchema } from "../../../schemas/app.schema";
import CustomButton from "../../common/CustomButton";
import CustomInputField from "../../common/CustomInputField";
import Dropdown from "../../common/Dropdown";
import Icon from "../../common/Icon";
import { EXAM_OPTIONS, LANGUAGE_OPTIONS } from "./constants";

const initialState = {
  name: "",
  exam: "",
  language: "",
};

// ~~~~~~~~~~~~~~~~~~~~~~~~~~~~ Form Component ~~~~~~~~~~~~~~~~~~~~~~~~~~~~
const Form = ({ formData, setFormData, errors, setErrors, isEditMode }) => {
  const setField = (name, value) => {
    setFormData((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: "" }));
  };

  return (
    <div className="border-primary rounded-lg border p-4 md:p-6">
      <div className="space-y-4">
        <CustomInputField
          label="Name"
          isMandatory={true}
          name="name"
          value={formData.name}
          onChange={(e) => setField("name", e.target.value)}
          placeholder="e.g. GemiNeet English"
          error={errors.name}
        />
        <Dropdown
          label="Exam"
          isMandatory={true}
          data={EXAM_OPTIONS}
          placeholder="Select exam"
          value={formData.exam}
          onSelect={(item) => setField("exam", item.value)}
          disabled={isEditMode}
          error={errors.exam}
        />
        <Dropdown
          label="Language"
          isMandatory={true}
          data={LANGUAGE_OPTIONS}
          placeholder="Select language"
          value={formData.language}
          onSelect={(item) => setField("language", item.value)}
          disabled={isEditMode}
          error={errors.language}
        />
        <p className="text-textSecondary text-xs">
          {isEditMode
            ? "Exam and language identify the app and cannot be changed."
            : "Exam and language cannot be changed after the app is created."}
        </p>
      </div>
    </div>
  );
};

// Mounted only while open, so form state starts fresh every time
const ModalContent = ({ onClose, data, loading, onSubmit }) => {
  const isEditMode = !!data;

  const [formData, setFormData] = useState(() =>
    data
      ? { name: data.name, exam: data.exam, language: data.language }
      : initialState,
  );
  const [errors, setErrors] = useState({});

  const handleClose = onClose;

  const handleSubmit = async (e) => {
    e.preventDefault();

    const schema = isEditMode ? updateAppSchema : createAppSchema;
    const result = schema.safeParse(formData);

    if (!result.success) {
      const fieldErrors = {};

      result.error.issues.forEach((err) => {
        fieldErrors[err.path.join(".")] = err.message;
      });

      setErrors(fieldErrors);
      toast.error("Please fix the errors in the form.");

      return;
    }

    setErrors({});

    const success = await onSubmit(result.data);

    if (success) {
      handleClose();
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm"
      onClick={handleClose}
    >
      {/* Modal content box */}
      <div
        className="mx-4 w-full max-w-xl rounded-2xl bg-white p-4"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-8 flex flex-row items-center justify-between gap-4 border-b border-gray-200 pb-4">
          <h1 className="text-text text-xl font-semibold">
            {isEditMode ? "Edit App" : "Add App"}
          </h1>
          <button
            type="button"
            aria-label="Close"
            onClick={handleClose}
            className="cursor-pointer rounded-full p-2 text-gray-400 transition-all hover:bg-gray-100 hover:text-gray-700"
          >
            <Icon name="X" size={18} />
          </button>
        </div>

        <Form
          formData={formData}
          setFormData={setFormData}
          errors={errors}
          setErrors={setErrors}
          isEditMode={isEditMode}
        />
        <div className="mt-8 flex flex-row items-center justify-end space-x-4 px-4">
          <CustomButton
            title={"Cancel"}
            onClick={handleClose}
            className="text-primary! border-primary border bg-white"
          />
          <CustomButton
            title={isEditMode ? "Update" : "Submit"}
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

const ManageAppModal = ({ isOpen, ...props }) => {
  if (!isOpen) {
    return null;
  }

  return <ModalContent {...props} />;
};

export default ManageAppModal;
