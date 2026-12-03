import { useState } from "react";
import toast from "react-hot-toast";
import {
  createSubjectSchema,
  updateSubjectSchema,
} from "../../../schemas/subject.schema";
import CustomButton from "../../common/CustomButton";
import CustomInputField from "../../common/CustomInputField";
import Icon from "../../common/Icon";

const initialState = {
  name: "",
  order: "1",
  questionsPerSet: "",
  durationOptions: ["", ""],
};

// ~~~~~~~~~~~~~~~~~~~~~~~~~~~~ Form Component ~~~~~~~~~~~~~~~~~~~~~~~~~~~~
const Form = ({ formData, setFormData, errors, setErrors }) => {
  function handleOnChange(event) {
    const { name, value } = event.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: "" }));
  }

  function handleDurationChange(index, value) {
    setFormData((prev) => {
      const durationOptions = [...prev.durationOptions];
      durationOptions[index] = value;
      return { ...prev, durationOptions };
    });
    setErrors((prev) => ({
      ...prev,
      durationOptions: "",
      [`durationOptions.${index}`]: "",
    }));
  }

  return (
    <div className="border-primary rounded-lg border p-4 md:p-6">
      <div className="space-y-4">
        <CustomInputField
          label="Name"
          isMandatory={true}
          name="name"
          value={formData.name}
          onChange={handleOnChange}
          maxLength={50}
          placeholder="e.g. Physics"
          error={errors.name}
          showLength
        />
        <CustomInputField
          label="Order"
          isMandatory={true}
          name="order"
          type="number"
          value={formData.order}
          onChange={handleOnChange}
          placeholder="e.g. 1"
          error={errors.order}
        />
        <CustomInputField
          label="Questions per Set"
          isMandatory={true}
          name="questionsPerSet"
          type="number"
          value={formData.questionsPerSet}
          onChange={handleOnChange}
          placeholder="e.g. 45"
          error={errors.questionsPerSet}
        />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {[0, 1].map((index) => (
            <CustomInputField
              key={index}
              label={`Duration Option ${index + 1} (minutes)`}
              isMandatory={true}
              name={`durationOptions.${index}`}
              type="number"
              value={formData.durationOptions[index]}
              onChange={(e) => handleDurationChange(index, e.target.value)}
              placeholder={index === 0 ? "e.g. 60" : "e.g. 80"}
              error={
                errors[`durationOptions.${index}`] ||
                (index === 1 ? errors.durationOptions : "")
              }
            />
          ))}
        </div>
      </div>
    </div>
  );
};

// Mounted only while open, so form state starts fresh every time
const ModalContent = ({ onClose, data, loading, onSubmit }) => {
  const isEditMode = !!data;

  const [formData, setFormData] = useState(() =>
    data
      ? {
          name: data.name || "",
          order: data.order ?? "",
          questionsPerSet: data.questionsPerSet ?? "",
          durationOptions: [
            String(data.durationOptions?.[0] ?? ""),
            String(data.durationOptions?.[1] ?? ""),
          ],
        }
      : initialState,
  );
  const [errors, setErrors] = useState({});

  const handleClose = onClose;

  const handleSubmit = async (e) => {
    e.preventDefault();

    const schema = isEditMode ? updateSubjectSchema : createSubjectSchema;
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
            {isEditMode ? "Edit Subject" : "Add Subject"}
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

const ManageSubjectModal = ({ isOpen, ...props }) => {
  if (!isOpen) {
    return null;
  }

  return <ModalContent {...props} />;
};

export default ManageSubjectModal;
