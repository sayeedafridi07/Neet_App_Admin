import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import toast from "react-hot-toast";
import { usePermissions } from "../../../../hooks/usePermissions";
import {
  bulkDeleteQuizQuestions,
  bulkUpdateQuizQuestionStatus,
  createQuizQuestion,
  deleteQuizQuestion,
  getChapterQuizzes,
  getQuizQuestions,
  importQuizQuestions,
  updateQuizQuestion,
} from "../../../../services/operations/chapterQuizAPI";
import Checkbox from "../../../common/CheckBox";
import CustomButton from "../../../common/CustomButton";
import DeleteModal from "../../../common/DeleteModal";
import Icon from "../../../common/Icon";
import MarkdownRenderer from "../../../common/MarkdownRenderer";
import Pagination from "../../../common/Pagination";
import SearchInput from "../../../common/SearchInput";
import {
  SkeletonRow,
  Table,
  TBody,
  TD,
  TH,
  THead,
  TR,
} from "../../../common/Table";
import ToggleSwitch from "../../../common/ToggleSwitch";
import ManageQuestionModal from "./ManageQuestionModal";
import UploadQuestionModal from "./UploadQuestionModal";
import { EmptyState, SectionCard } from "../shared";

const tableColumns = ["SNO", "Question", "Status", "Action"];

// Plain letter: "(c)" renders as a © ligature in some fonts
const optionLabel = (index) => String.fromCharCode(65 + index);

// The backend may send "2.000000"; show it as "2". Kept as a string on purpose
const trimZeros = (value) => {
  if (!value || !value.includes(".")) return value;
  return value.replace(/0+$/, "").replace(/\.$/, "");
};

// Thumbnail; click opens the full-size image
const Thumbnail = ({ src, alt }) => (
  <a
    href={src}
    target="_blank"
    rel="noopener noreferrer"
    className="mt-2 inline-block"
  >
    <img
      src={src}
      alt={alt}
      loading="lazy"
      className="border-border max-h-32 max-w-full rounded-lg border bg-white object-contain"
    />
  </a>
);

// Pass `chapterId` to load the chapter's quiz, or pass `quiz` directly (test
// series) along with `quizQueryKey` so the question count refreshes
function QuestionsSection({ chapterId, quiz: quizProp, quizQueryKey }) {
  const { isSuperAdmin } = usePermissions();
  const queryClient = useQueryClient();
  const { data: quizResponse } = useQuery({
    queryKey: ["quizzes", chapterId],
    queryFn: () => getChapterQuizzes(chapterId, { page: 1, limit: 1 }),
    enabled: !!chapterId && !quizProp,
  });
  // A chapter has a single quiz
  const quiz = quizProp ?? quizResponse?.data?.quizzes?.[0];
  const quizId = quiz?.id;

  const [query, setQuery] = useState({ page: 1, limit: 20, search: "" });
  const [editingQuestion, setEditingQuestion] = useState(null);
  const [showManageModal, setShowManageModal] = useState(false);
  const [showImportModal, setShowImportModal] = useState(false);
  const [deletingQuestion, setDeletingQuestion] = useState(null);
  const [selection, setSelection] = useState({ key: null, ids: [] });
  const [showBulkDeleteModal, setShowBulkDeleteModal] = useState(false);

  const { data: response, isLoading } = useQuery({
    queryKey: ["quiz-questions", quizId, query],
    queryFn: () => getQuizQuestions(quizId, query),
    enabled: !!quizId,
  });
  const { questions = [], pagination = {} } = response?.data || {};
  const { total = 0, page = 1, limit = 20, totalPages = 0 } = pagination;

  // Selection is scoped to the visible page/search; it resets when they change
  const selectionKey = JSON.stringify([quizId, query]);
  const selectedIds = selection.key === selectionKey ? selection.ids : [];
  const setSelectedIds = (update) =>
    setSelection((prev) => {
      const current = prev.key === selectionKey ? prev.ids : [];
      const ids = typeof update === "function" ? update(current) : update;
      return { key: selectionKey, ids };
    });

  const pageIds = questions.map((q) => q.id);
  const allSelected =
    pageIds.length > 0 && pageIds.every((id) => selectedIds.includes(id));
  const someSelected = selectedIds.length > 0 && !allSelected;

  const toggleSelectAll = () => setSelectedIds(allSelected ? [] : pageIds);

  const toggleSelect = (id) =>
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    );

  // Quiz summary shows the question count
  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: ["quiz-questions", quizId] });
    queryClient.invalidateQueries({
      queryKey: quizQueryKey ?? ["quizzes", chapterId],
    });
  };

  const openModal = (question = null) => {
    setEditingQuestion(question);
    setShowManageModal(true);
  };

  const closeModal = () => {
    setEditingQuestion(null);
    setShowManageModal(false);
  };

  const { mutateAsync: saveQuestion, isPending: isSaving } = useMutation({
    mutationFn: ({ body, files }) =>
      editingQuestion
        ? updateQuizQuestion(quizId, editingQuestion.id, body, files)
        : createQuizQuestion(quizId, body, files),
    onSuccess: () => {
      toast.success(
        editingQuestion
          ? "Question updated successfully"
          : "Question added successfully",
      );
      invalidate();
    },
    onError: (error) => {
      toast.error(error?.response?.data?.message || "Could not save question");
    },
  });

  // Returns true on success so the modal knows to close itself
  const handleSave = async (body, files) => {
    try {
      await saveQuestion({ body, files });
      return true;
    } catch {
      return false;
    }
  };

  const { mutateAsync: importQuestions, isPending: isImporting } = useMutation({
    mutationFn: (file) => importQuizQuestions(quizId, file),
    onSuccess: () => invalidate(),
  });

  // Returns the import summary (imported, total, skipped) for the result
  // view, or null if the whole upload failed.
  // Import errors list every unreadable question, one per line
  const handleImport = async (file) => {
    try {
      const res = await importQuestions(file);
      return res?.data ?? { imported: 0, total: 0, skipped: [] };
    } catch (error) {
      toast.error(
        (
          error?.response?.data?.message || "Could not import questions"
        ).replaceAll("; ", "\n"),
      );
      return null;
    }
  };

  const { mutate: removeQuestion, isPending: isDeleting } = useMutation({
    mutationFn: (id) => deleteQuizQuestion(quizId, id),
    onSuccess: () => {
      toast.success("Question deleted successfully");
      setDeletingQuestion(null);
      invalidate();
    },
    onError: (error) => {
      toast.error(
        error?.response?.data?.message || "Could not delete question",
      );
    },
  });

  const { mutate: removeQuestions, isPending: isBulkDeleting } = useMutation({
    mutationFn: (ids) => bulkDeleteQuizQuestions(quizId, ids),
    onSuccess: (res) => {
      const count = res?.data?.deleted ?? selectedIds.length;
      toast.success(`Deleted ${count} question${count === 1 ? "" : "s"}`);
      setSelectedIds([]);
      setShowBulkDeleteModal(false);
      // Step back if the current page is now empty
      if (count >= questions.length && page > 1) {
        setQuery((prev) => ({ ...prev, page: prev.page - 1 }));
      }
      invalidate();
    },
    onError: (error) => {
      toast.error(
        error?.response?.data?.message || "Could not delete questions",
      );
    },
  });

  const {
    mutate: updateStatuses,
    isPending: isUpdatingStatuses,
    variables: statusVariables,
  } = useMutation({
    mutationFn: ({ ids, isActive }) =>
      bulkUpdateQuizQuestionStatus(quizId, ids, isActive),
    onSuccess: (res, { ids, isActive }) => {
      const count = res?.data?.updated ?? ids.length;
      toast.success(
        `${isActive ? "Activated" : "Deactivated"} ${count} question${count === 1 ? "" : "s"}`,
      );
      setSelectedIds([]);
      invalidate();
    },
    onError: (error) => {
      toast.error(error?.response?.data?.message || "Could not update status");
    },
  });

  const { mutate: toggleStatus } = useMutation({
    mutationFn: ({ id, isActive }) =>
      updateQuizQuestion(quizId, id, { isActive }),
    onSuccess: () => {
      toast.success("Status updated successfully");
      invalidate();
    },
    onError: (error) => {
      toast.error(error?.response?.data?.message || "Could not update status");
    },
  });

  // Questions belong to the quiz, so there's nothing to show until it exists
  if (!quiz) return null;

  const actions = (
    <div className="flex flex-wrap gap-2">
      {selectedIds.length > 0 && (
        <>
          <CustomButton
            title="Activate"
            iconName="Eye"
            onClick={() => updateStatuses({ ids: selectedIds, isActive: true })}
            loading={isUpdatingStatuses && statusVariables?.isActive === true}
            disabled={isUpdatingStatuses}
            className="bg-success! border-success! border"
          />
          <CustomButton
            title="Deactivate"
            iconName="EyeOff"
            onClick={() =>
              updateStatuses({ ids: selectedIds, isActive: false })
            }
            loading={isUpdatingStatuses && statusVariables?.isActive === false}
            disabled={isUpdatingStatuses}
            className="bg-warning! border-warning! border"
          />
        </>
      )}
      {isSuperAdmin && selectedIds.length > 0 && (
        <CustomButton
          title={`Delete Selected (${selectedIds.length})`}
          iconName="Trash2"
          onClick={() => setShowBulkDeleteModal(true)}
          className="bg-error! border-error! border"
        />
      )}
      <CustomButton
        title="Upload Questions"
        iconName="FileUp"
        onClick={() => setShowImportModal(true)}
        className="text-primary! border-primary border bg-transparent"
      />
      <CustomButton
        title="Add Question"
        iconName="Plus"
        onClick={() => openModal()}
      />
    </div>
  );

  return (
    <SectionCard
      icon="ListChecks"
      title="Questions"
      subtitle={`${quiz.questionCount ?? 0} question${quiz.questionCount === 1 ? "" : "s"}`}
      action={actions}
    >
      {(quiz.questionCount > 0 || query.search) && (
        <div className="mb-4">
          <SearchInput
            placeholder="Search questions..."
            onSearch={(value) =>
              setQuery((prev) => ({ ...prev, page: 1, search: value }))
            }
            resultCount={query.search && !isLoading ? total : null}
            className="w-full lg:max-w-xl"
          />
        </div>
      )}

      {isLoading ? (
        <Table>
          <THead>
            <TR>
              {tableColumns.map((column, index) => (
                <TH key={index}>{column}</TH>
              ))}
            </TR>
          </THead>
          <TBody>
            {Array(5)
              .fill()
              .map((_, i) => (
                <SkeletonRow key={i} columns={tableColumns.length + 1} />
              ))}
          </TBody>
        </Table>
      ) : questions.length > 0 ? (
        <>
          <Table>
            <THead>
              <TR>
                <TH>
                  <Checkbox
                    checked={allSelected}
                    indeterminate={someSelected}
                    onChange={toggleSelectAll}
                  />
                </TH>
                {tableColumns.map((column, index) => (
                  <TH key={index}>{column}</TH>
                ))}
              </TR>
            </THead>
            <TBody>
              {questions.map((question, index) => {
                return (
                  <TR key={question.id}>
                    <TD>
                      <Checkbox
                        checked={selectedIds.includes(question.id)}
                        onChange={() => toggleSelect(question.id)}
                      />
                    </TD>
                    {/* S.No. accounts for current page offset */}
                    <TD>{(page - 1) * limit + index + 1}</TD>
                    <TD className="text-text max-w-xl min-w-96 text-sm font-medium whitespace-normal!">
                      <span
                        className={`mb-2 inline-block rounded-full px-2 py-0.5 text-xs font-semibold ${
                          question.type === "NUMERICAL"
                            ? "bg-primary/10 text-primary"
                            : "bg-surface text-textSecondary"
                        }`}
                      >
                        {question.type === "NUMERICAL" ? "Numerical" : "MCQ"}
                      </span>
                      <MarkdownRenderer>{question.question}</MarkdownRenderer>
                      {/* Thumbnail; click opens the full-size image */}
                      {question.imageUrl && (
                        <Thumbnail src={question.imageUrl} alt="Question" />
                      )}
                      {/* Numerical answer, e.g. "2 ± 0.01" */}
                      {question.type === "NUMERICAL" && (
                        <div className="border-success bg-success/10 text-success mt-3 rounded-xl border px-3 py-2">
                          Answer: {trimZeros(question.numericalAnswer)}
                          {Number(question.numericalTolerance) > 0 &&
                            ` ± ${trimZeros(question.numericalTolerance)}`}
                        </div>
                      )}
                      {/* Options as cards; the correct one is highlighted */}
                      <div className="mt-3 space-y-2">
                        {question.options?.map((option, i) => (
                          <div
                            key={option.id ?? i}
                            className={`flex items-start gap-3 rounded-xl border px-3 py-2 ${
                              option.isCorrect
                                ? "border-success bg-success/10 text-success"
                                : "border-border bg-surface text-textSecondary"
                            }`}
                          >
                            {option.isCorrect ? (
                              <span className="bg-success text-onPrimary mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full">
                                <Icon name="Check" size={12} />
                              </span>
                            ) : (
                              <span className="border-border mt-0.5 h-5 w-5 shrink-0 rounded-full border" />
                            )}
                            <span className="text-textMuted font-semibold">
                              {optionLabel(i)}.
                            </span>
                            <div
                              className={`min-w-0 flex-1 space-y-2 ${
                                option.isCorrect ? "font-medium" : "font-normal"
                              }`}
                            >
                              {option.text && (
                                <MarkdownRenderer>
                                  {option.text}
                                </MarkdownRenderer>
                              )}
                              {option.imageUrl && (
                                <Thumbnail
                                  src={option.imageUrl}
                                  alt={`Option ${optionLabel(i)}`}
                                />
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                      {(question.explanation ||
                        question.explanationImageUrl) && (
                        <div className="border-border bg-background mt-3 rounded-xl border px-3 py-2 font-normal">
                          <p className="text-primary mb-1 text-xs font-semibold uppercase">
                            Explanation
                          </p>
                          <MarkdownRenderer>
                            {question.explanation}
                          </MarkdownRenderer>
                          {question.explanationImageUrl && (
                            <Thumbnail
                              src={question.explanationImageUrl}
                              alt="Explanation"
                            />
                          )}
                        </div>
                      )}
                    </TD>
                    <TD>
                      <ToggleSwitch
                        label=""
                        name={`question-status-${question.id}`}
                        checked={question.isActive}
                        onChange={() =>
                          toggleStatus({
                            id: question.id,
                            isActive: !question.isActive,
                          })
                        }
                      />
                    </TD>
                    <TD>
                      <div className="flex gap-2">
                        <button
                          onClick={() => openModal(question)}
                          className="group hover:bg-primary/10 cursor-pointer rounded-full p-2 transition"
                          title="Edit"
                        >
                          <Icon
                            name="Pencil"
                            size={20}
                            className="group-hover:text-primary/80 text-text"
                          />
                        </button>
                        {isSuperAdmin && (
                          <button
                            onClick={() => setDeletingQuestion(question)}
                            className="group hover:bg-error/10 cursor-pointer rounded-full p-2 transition"
                            title="Delete"
                          >
                            <Icon
                              name="Trash"
                              size={20}
                              className="text-text group-hover:text-error"
                            />
                          </button>
                        )}
                      </div>
                    </TD>
                  </TR>
                );
              })}
            </TBody>
          </Table>
          {(totalPages > 1 || total > 0) && (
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
      ) : query.search ? (
        <EmptyState
          icon="Search"
          title="No matching questions"
          description="Try different keywords."
          action={
            <CustomButton
              title="Clear Search"
              onClick={() =>
                setQuery((prev) => ({ ...prev, page: 1, search: "" }))
              }
            />
          }
        />
      ) : (
        <EmptyState
          icon="ListChecks"
          title="No questions yet"
          description="Add questions one by one, or import them from a Word document."
        />
      )}

      <ManageQuestionModal
        isOpen={showManageModal}
        onClose={closeModal}
        question={editingQuestion}
        loading={isSaving}
        onSubmit={handleSave}
      />

      <UploadQuestionModal
        isOpen={showImportModal}
        onClose={() => setShowImportModal(false)}
        loading={isImporting}
        onSubmit={handleImport}
      />

      <DeleteModal
        isOpen={!!deletingQuestion}
        onClose={() => setDeletingQuestion(null)}
        onDelete={() => deletingQuestion && removeQuestion(deletingQuestion.id)}
        loading={isDeleting}
        title="Delete Question"
      >
        Are you sure you want to delete this question? This action cannot be
        undone.
      </DeleteModal>

      <DeleteModal
        isOpen={showBulkDeleteModal}
        onClose={() => setShowBulkDeleteModal(false)}
        onDelete={() => selectedIds.length && removeQuestions(selectedIds)}
        loading={isBulkDeleting}
        title="Delete Questions"
      >
        Are you sure you want to delete {selectedIds.length} selected question
        {selectedIds.length === 1 ? "" : "s"}? This action cannot be undone.
      </DeleteModal>
    </SectionCard>
  );
}

export default QuestionsSection;
