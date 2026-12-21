import { useState } from "react";
import toast from "react-hot-toast";
import excelIcon from "../../../../assets/images/file.png";
import CustomButton from "../../../common/CustomButton";
import FileDropzone from "../../../common/FileDropzone";
import Icon from "../../../common/Icon";

// One number in the result summary, e.g. "3 Imported"
const SummaryBox = ({ label, value, className }) => (
  <div className={`flex-1 rounded-xl border p-4 text-center ${className}`}>
    <p className="text-2xl font-semibold">{value}</p>
    <p className="text-sm">{label}</p>
  </div>
);

// Shown after the upload: how many questions were imported and why the
// others were skipped
const ImportResult = ({ result }) => {
  const skipped = result.skipped ?? [];

  return (
    <div className="space-y-4">
      <div className="flex gap-3">
        <SummaryBox
          label="Total"
          value={result.total}
          className="text-text border-gray-200"
        />
        <SummaryBox
          label="Imported"
          value={result.imported}
          className="border-success bg-success/10 text-success"
        />
        <SummaryBox
          label="Skipped"
          value={skipped.length}
          className="border-error bg-error/10 text-error"
        />
      </div>

      {skipped.length > 0 && (
        <div>
          <p className="text-text mb-2 text-sm font-semibold">
            Skipped questions
          </p>
          <div className="max-h-80 space-y-2 overflow-y-auto">
            {skipped.map((item) => (
              <div
                key={item.index}
                className="rounded-xl border border-gray-200 px-3 py-2"
              >
                <p className="text-text text-sm font-medium">
                  Q{item.index}. {item.preview}
                </p>
                <p className="text-error mt-1 text-xs">{item.error}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

const UploadQuestionModal = ({ isOpen, onClose, loading, onSubmit }) => {
  const [file, setFile] = useState(null);
  const [error, setError] = useState("");
  // Import summary from the backend; once set, the result view is shown
  const [result, setResult] = useState(null);

  const handleClose = () => {
    if (loading) return;
    setFile(null);
    setError("");
    setResult(null);
    onClose();
  };

  const handleFileChange = (selectedFile) => {
    if (selectedFile) {
      setFile(selectedFile);
      setError("");
    }
  };

  const handleSubmit = async () => {
    if (!file) {
      setError("File is required");
      toast.error("Please upload a file");
      return;
    }

    // onSubmit returns the import summary, or null if the upload failed
    const data = await onSubmit(file);
    if (data) setResult(data);
  };

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm"
      onClick={handleClose}
    >
      <div
        className="mx-4 max-h-[95vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-4"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="mb-8 flex flex-row items-center justify-between gap-4 border-b border-gray-200 pb-4">
          <h1 className="text-text text-xl font-semibold">
            {result ? "Import Result" : "Upload Questions"}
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

        {result ? (
          <>
            <ImportResult result={result} />

            <div className="mt-8 flex items-center justify-end">
              <CustomButton
                title="Done"
                onClick={handleClose}
                className="border-primary !bg-primary border"
              />
            </div>
          </>
        ) : (
          <>
            {/* File Upload */}
            <div className="border-primary rounded-lg border p-4 md:p-6">
              <FileDropzone
                label="Upload File"
                required
                value={file}
                onChange={handleFileChange}
                error={error}
                icon={excelIcon}
                accept={{
                  "text/csv": [".csv"],
                  "application/vnd.ms-excel": [".xls"],
                  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet":
                    [".xlsx"],
                  "application/vnd.openxmlformats-officedocument.wordprocessingml.document":
                    [".docx"],
                }}
                maxFileSize={10}
                invalidTypeMessage="Only Excel, CSV and WORD files are accepted"
                helperText="CSV, XLS, XLSX, DOCX files only · Max size 10 MB"
              />
            </div>

            {/* Footer */}
            <div className="mt-8 flex items-center justify-end gap-4">
              <CustomButton
                title="Cancel"
                onClick={handleClose}
                disabled={loading}
                className="border-primary !text-primary border bg-white"
              />

              <CustomButton
                title="Upload"
                disabled={loading}
                loading={loading}
                onClick={handleSubmit}
                className="border-primary !bg-primary border"
              />
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default UploadQuestionModal;
