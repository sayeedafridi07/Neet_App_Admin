import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import moment from "moment";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { usePermissions } from "../../../../hooks/usePermissions";
import {
  createChapterQuiz,
  deleteChapterQuiz,
  getChapterQuizzes,
  updateChapterQuiz,
} from "../../../../services/operations/chapterQuizAPI";
import CustomButton from "../../../common/CustomButton";
import DeleteModal from "../../../common/DeleteModal";
import Icon from "../../../common/Icon";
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
import { EmptyState, SectionCard } from "../shared";
import ManageQuizModal from "./ManageQuizModal";

const tableColumns = [
  "SNO",
  "Title",
  "Questions",
  "Marking (+/-/0)",
  "Status",
  "Updated At",
  "Action",
];

const formatMarks = (n) => (n > 0 ? `+${n}` : `${n}`);

// JEE chapters have many quizzes; each opens its own page (ChapterQuizDetail).
// createOpen/onCreateClose let the page header open the create modal
function ChapterQuizList({
  chapterId,
  chapterName,
  subject,
  createOpen = false,
  onCreateClose,
}) {
  const { isSuperAdmin } = usePermissions();
  const queryClient = useQueryClient();
  // All keys sit under ["quizzes", chapterId] so one invalidation refreshes all
  const baseKey = ["quizzes", chapterId];
  const [query, setQuery] = useState({ page: 1, limit: 10, search: "" });
  const navigate = useNavigate();
  const openQuiz = (id) => navigate(id);
  // null = create, otherwise the quiz being edited
  const [editingQuiz, setEditingQuiz] = useState(null);
  const [showManageModal, setShowManageModal] = useState(false);
  const [deletingQuiz, setDeletingQuiz] = useState(null);

  const { data: response, isLoading } = useQuery({
    queryKey: [...baseKey, "list", query],
    queryFn: () => getChapterQuizzes(chapterId, query),
    enabled: !!chapterId,
  });
  const { quizzes = [], pagination = {} } = response?.data || {};
  const { total = 0, page = 1, limit = 10, totalPages = 0 } = pagination;

  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: baseKey });
    queryClient.invalidateQueries({ queryKey: ["chapter"] });
  };

  const isCreating = createOpen || (showManageModal && !editingQuiz);

  const openEditModal = (quiz) => {
    setEditingQuiz(quiz);
    setShowManageModal(true);
  };

  const closeManageModal = () => {
    setEditingQuiz(null);
    setShowManageModal(false);
    onCreateClose?.();
  };

  const { mutateAsync: saveQuiz, isPending: isSaving } = useMutation({
    mutationFn: ({ id, body }) =>
      id ? updateChapterQuiz(id, body) : createChapterQuiz(body),
    onSuccess: (_, { id }) => {
      toast.success(
        id ? "Quiz updated successfully" : "Quiz created successfully",
      );
      invalidate();
    },
    onError: (error) => {
      toast.error(error?.response?.data?.message || "Could not save quiz");
    },
  });

  // Returns true on success so the modal knows to close itself
  const handleSave = async (body) => {
    try {
      await saveQuiz({ id: isCreating ? null : editingQuiz?.id, body });
      return true;
    } catch {
      return false;
    }
  };

  const {
    mutate: toggleStatus,
    isPending: isTogglingStatus,
    variables: togglingVariables,
  } = useMutation({
    mutationFn: ({ id, isActive }) => updateChapterQuiz(id, { isActive }),
    onSuccess: (_, { isActive }) => {
      toast.success(isActive ? "Quiz activated" : "Quiz deactivated");
      invalidate();
    },
    onError: (error) => {
      toast.error(error?.response?.data?.message || "Could not update status");
    },
  });

  const { mutate: removeQuiz, isPending: isDeleting } = useMutation({
    mutationFn: (id) => deleteChapterQuiz(id),
    onSuccess: () => {
      toast.success("Quiz deleted successfully");
      setDeletingQuiz(null);
      invalidate();
    },
    onError: (error) => {
      toast.error(error?.response?.data?.message || "Could not delete quiz");
    },
  });

  const modals = (
    <>
      <ManageQuizModal
        isOpen={showManageModal || createOpen}
        onClose={closeManageModal}
        chapterId={chapterId}
        chapterName={isCreating ? "" : chapterName}
        subject={subject}
        quiz={isCreating ? null : editingQuiz}
        loading={isSaving}
        onSubmit={handleSave}
      />

      <DeleteModal
        isOpen={!!deletingQuiz}
        onClose={() => setDeletingQuiz(null)}
        onDelete={() => deletingQuiz && removeQuiz(deletingQuiz.id)}
        loading={isDeleting}
        title={`Delete Quiz${deletingQuiz?.title ? `: ${deletingQuiz.title}` : ""}`}
      >
        This will permanently delete the quiz and all its questions. This action
        cannot be undone.
      </DeleteModal>
    </>
  );

  // ─── Quiz list ────────────────────────────────────────────────────────────
  const tableHead = (
    <THead>
      <TR>
        {tableColumns.map((column) => (
          <TH key={column}>{column}</TH>
        ))}
      </TR>
    </THead>
  );

  return (
    <SectionCard
      icon="ClipboardList"
      title="Quizzes"
      subtitle={`${total} quiz${total === 1 ? "" : "zes"} in this chapter`}
    >
      {(total > 0 || query.search) && (
        <div className="mb-4">
          <SearchInput
            placeholder="Search by title..."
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
          {tableHead}
          <TBody>
            {Array(3)
              .fill()
              .map((_, i) => (
                <SkeletonRow key={i} columns={tableColumns.length} />
              ))}
          </TBody>
        </Table>
      ) : quizzes.length > 0 ? (
        <>
          <Table>
            {tableHead}
            <TBody>
              {quizzes.map((quiz, index) => (
                <TR key={quiz.id}>
                  <TD>{(page - 1) * limit + index + 1}</TD>
                  <TD className="text-text text-sm">
                    <button
                      type="button"
                      onClick={() => openQuiz(quiz.id)}
                      className="hover:text-primary cursor-pointer text-left font-medium transition"
                    >
                      {quiz.title || "Untitled Quiz"}
                    </button>
                    {quiz.description && (
                      <p className="text-textSecondary line-clamp-1 max-w-xs text-xs">
                        {quiz.description}
                      </p>
                    )}
                  </TD>
                  <TD className="text-text text-sm">
                    {quiz.questionCount ?? 0}
                  </TD>
                  <TD className="text-text text-sm">
                    {formatMarks(quiz.correctMarks ?? 4)} /{" "}
                    {formatMarks(quiz.wrongMarks ?? -1)} /{" "}
                    {quiz.skippedMarks ?? 0}
                  </TD>
                  <TD>
                    <ToggleSwitch
                      checked={!!quiz.isActive}
                      disabled={
                        isTogglingStatus && togglingVariables?.id === quiz.id
                      }
                      onChange={() =>
                        toggleStatus({ id: quiz.id, isActive: !quiz.isActive })
                      }
                    />
                  </TD>
                  <TD className="text-text text-sm">
                    {moment(quiz.updatedAt).format("DD MMM YYYY, hh:mm A")}
                  </TD>
                  <TD>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => openQuiz(quiz.id)}
                        className="group hover:bg-primary/10 cursor-pointer rounded-full p-2 transition"
                        title="View Questions"
                      >
                        <Icon
                          name="Eye"
                          size={20}
                          className="group-hover:text-primary/80 text-text"
                        />
                      </button>
                      <button
                        onClick={() => openEditModal(quiz)}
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
                          onClick={() => setDeletingQuiz(quiz)}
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
              ))}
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
          title="No matching quizzes"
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
          icon="ClipboardList"
          title="No quizzes yet"
          description="Use Add Quiz to create one, then add or import its questions."
        />
      )}
      {modals}
    </SectionCard>
  );
}

export default ChapterQuizList;
