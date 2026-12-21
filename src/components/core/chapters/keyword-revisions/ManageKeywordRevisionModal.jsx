import { useState } from "react";
import toast from "react-hot-toast";
import {
  createKeywordRevisionSchema,
  updateKeywordRevisionSchema,
} from "../../../../schemas/keywordRevision.schema";
import CustomButton from "../../../common/CustomButton";
import CustomInputField from "../../../common/CustomInputField";
import FileDropzone from "../../../common/FileDropzone";
import Icon from "../../../common/Icon";

const MAX_IMAGE_SIZE_MB = 5;
// Defined once so the dropzone doesn't see a new object every render
const IMAGE_ACCEPT = {
  "image/jpeg": [".jpg", ".jpeg"],
  "image/png": [".png"],
  "image/webp": [".webp"],
};

const initialState = {
  title: "",
  description: "",
  pageReference: "",
  order: "1",
  image: null,
};

// ~~~~~~~~~~~~~~~~~~~~~~~~~~~~ Form Component ~~~~~~~~~~~~~~~~~~~~~~~~~~~~
const Form = ({
  formData,
  setFormData,
  errors,
  setErrors,
  existingImageUrl,
}) => {
  function handleOnChange(event) {
    const { name, value } = event.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) =>
      name === "title"
        ? { ...prev, title: "", image: "" }
        : { ...prev, [name]: "" },
    );
  }

  return (
    <div className="border-primary rounded-lg border p-4 md:p-6">
      <div className="space-y-4">
        <FileDropzone
          label="Image"
          // A freshly picked file wins; otherwise show the saved image
          value={formData.image || existingImageUrl}
          onChange={(file) => {
            setFormData((prev) => ({ ...prev, image: file }));
            // Either one satisfies the title-or-image rule
            setErrors((prev) => ({ ...prev, image: "", title: "" }));
          }}
          accept={IMAGE_ACCEPT}
          maxFileSize={MAX_IMAGE_SIZE_MB}
          helperText={`JPG, PNG or WEBP, up to ${MAX_IMAGE_SIZE_MB}MB`}
          invalidTypeMessage="Only JPG, PNG and WEBP images are allowed"
          error={errors.image}
        />
        <CustomInputField
          label="Title"
          name="title"
          multiline
          value={formData.title}
          onChange={handleOnChange}
          maxLength={500}
          placeholder="e.g. Mitochondria"
          error={errors.title}
          showLength
        />
        <CustomInputField
          label="Description"
          name="description"
          multiline
          value={formData.description}
          onChange={handleOnChange}
          maxLength={500}
          isMandatory={true}
          placeholder="Explanation shown on the back of the card"
          error={errors.description}
          showLength
        />
        <CustomInputField
          label="Reference Page Number"
          isMandatory={true}
          name="pageReference"
          value={formData.pageReference}
          onChange={handleOnChange}
          maxLength={50}
          placeholder="e.g. 42"
          error={errors.pageReference}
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
      </div>
    </div>
  );
};

// Mounted only while open, so form state starts fresh every time
const ModalContent = ({ onClose, chapterId, loading, onSubmit, revision }) => {
  const isEdit = !!revision;
  const [formData, setFormData] = useState(
    isEdit
      ? {
          title: revision.title ?? "",
          description: revision.description ?? "",
          pageReference:
            revision.pageReference != null
              ? String(revision.pageReference)
              : "",
          order: revision.order != null ? String(revision.order) : "",
          image: null,
        }
      : initialState,
  );
  const [errors, setErrors] = useState({});

  const handleClose = onClose;

  const handleSubmit = async (e) => {
    e.preventDefault();

    const { image, ...rest } = formData;
    const result = isEdit
      ? updateKeywordRevisionSchema.safeParse(rest)
      : createKeywordRevisionSchema.safeParse({ ...rest, chapterId });

    const fieldErrors = {};
    if (!result.success) {
      result.error.issues.forEach((err) => {
        fieldErrors[err.path.join(".")] = err.message;
      });
    }
    // A card needs a title, an image, or both
    const hasImage = !!image || (isEdit && !!revision.imageUrl);
    if (!formData.title.trim() && !hasImage) {
      const message = "Add a title or an image";
      fieldErrors.title = message;
      fieldErrors.image = message;
    }

    if (Object.keys(fieldErrors).length) {
      setErrors(fieldErrors);
      toast.error("Please fix the errors in the form.");

      return;
    }

    setErrors({});

    const success = await onSubmit(result.data, image);

    if (success) {
      handleClose();
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm"
      onClick={loading ? undefined : handleClose}
    >
      {/* Modal content box */}
      <div
        className="mx-4 max-h-[95vh] w-full max-w-xl overflow-y-auto rounded-2xl bg-white p-4"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-8 flex flex-row items-center justify-between gap-4 border-b border-gray-200 pb-4">
          <h1 className="text-text text-xl font-semibold">
            {isEdit ? "Edit Key Term" : "Add Key Term"}
          </h1>
          <button
            type="button"
            aria-label="Close"
            onClick={handleClose}
            disabled={loading}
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
          existingImageUrl={revision?.imageUrl}
        />
        <div className="mt-8 flex flex-row items-center justify-end space-x-4 px-4">
          <CustomButton
            title={"Cancel"}
            onClick={handleClose}
            disabled={loading}
            className="text-primary! border-primary border bg-white"
          />
          <CustomButton
            title={isEdit ? "Update" : "Save"}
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

const ManageKeywordRevisionModal = ({ isOpen, ...props }) => {
  if (!isOpen) {
    return null;
  }

  return <ModalContent {...props} />;
};

export default ManageKeywordRevisionModal;
