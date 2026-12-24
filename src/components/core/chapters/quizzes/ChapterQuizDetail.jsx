import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import toast from "react-hot-toast";
import { useNavigate, useParams } from "react-router-dom";
import { usePermissions } from "../../../../hooks/usePermissions";
import { getChapterBySlug } from "../../../../services/operations/chapterAPI";
import {
  deleteChapterQuiz,
  getQuizById,
  updateChapterQuiz,
} from "../../../../services/operations/chapterQuizAPI";
import DeleteModal from "../../../common/DeleteModal";
import Icon from "../../../common/Icon";
import ChapterQuizOverview from "./ChapterQuizOverview";
import ManageQuizModal from "./ManageQuizModal";
import QuestionsSection from "./QuestionsSection";

// Index of the "Quiz & Questions" tab in ChapterDetail
const QUIZ_TAB = 2;

// One quiz of a JEE chapter (JEE chapters have many), mirroring TestSeriesDetail
function ChapterQuizDetail() {
  const { chapterSlug, quizId } = useParams();
  const navigate = useNavigate();
  const { isSuperAdmin } = usePermissions();
  const queryClient = useQueryClient();
  const [showManageModal, setShowManageModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const backTo = `..?tab=${QUIZ_TAB}`;

  const { data: chapterResponse } = useQuery({
    queryKey: ["chapter", chapterSlug],
    queryFn: () => getChapterBySlug(chapterSlug),
    enabled: !!chapterSlug,
  });
  const chapter = chapterResponse?.data;
  const chapterId = chapter?.id;

  // Under ["quizzes", chapterId] so the chapter's quiz list refreshes too
  const baseKey = ["quizzes", chapterId];
  const { data: response, isLoading } = useQuery({
    queryKey: [...baseKey, "detail", quizId],
    queryFn: () => getQuizById(quizId),
    enabled: !!quizId && !!chapterId,
  });
  const quiz = response?.data;

  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: baseKey });
    queryClient.invalidateQueries({ queryKey: ["chapter"] });
  };

  const { mutateAsync: saveQuiz, isPending: isSaving } = useMutation({
    mutationFn: (body) => updateChapterQuiz(quizId, body),
    onSuccess: () => {
      toast.success("Quiz updated successfully");
      invalidate();
    },
    onError: (error) => {
      toast.error(error?.response?.data?.message || "Could not save quiz");
    },
  });

  const handleSave = async (body) => {
    try {
      await saveQuiz(body);
      return true;
    } catch {
      return false;
    }
  };

  const { mutate: toggleStatus, isPending: isTogglingStatus } = useMutation({
    mutationFn: (isActive) => updateChapterQuiz(quizId, { isActive }),
    onSuccess: (_, isActive) => {
      toast.success(isActive ? "Quiz activated" : "Quiz deactivated");
      invalidate();
    },
    onError: (error) => {
      toast.error(error?.response?.data?.message || "Could not update status");
    },
  });

  const { mutate: removeQuiz, isPending: isDeleting } = useMutation({
    mutationFn: () => deleteChapterQuiz(quizId),
    onSuccess: () => {
      toast.success("Quiz deleted successfully");
      invalidate();
      navigate(backTo, { relative: "path" });
    },
    onError: (error) => {
      toast.error(error?.response?.data?.message || "Could not delete quiz");
    },
  });

  return (
    <div>
      <h1 className="font-roboto text-text mb-6 text-xl font-semibold md:text-3xl">
        {chapter?.name ?? chapterSlug}
      </h1>

      {isLoading || !chapterId ? (
        <div className="space-y-6">
          <div className="h-64 animate-pulse rounded-3xl bg-gray-100" />
          <div className="h-96 animate-pulse rounded-3xl bg-gray-100" />
        </div>
      ) : quiz ? (
        <div className="flex flex-col gap-4">
          <ChapterQuizOverview
            quiz={quiz}
            onEdit={() => setShowManageModal(true)}
            onToggleStatus={() => toggleStatus(!quiz.isActive)}
            statusLoading={isTogglingStatus}
            onDelete={isSuperAdmin ? () => setShowDeleteModal(true) : undefined}
          />
          <QuestionsSection quiz={quiz} quizQueryKey={baseKey} />
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center py-10 text-center sm:py-16">
          <Icon
            name="ClipboardList"
            className="text-textMuted mb-3 h-12 w-12 sm:mb-4 sm:h-16 sm:w-16"
          />
          <h3 className="text-text text-lg font-medium sm:text-xl">
            Quiz Not Found
          </h3>
        </div>
      )}

      <ManageQuizModal
        isOpen={showManageModal}
        onClose={() => setShowManageModal(false)}
        chapterId={chapterId}
        subject={chapter?.subject}
        quiz={quiz}
        loading={isSaving}
        onSubmit={handleSave}
      />

      <DeleteModal
        isOpen={showDeleteModal}
        onClose={() => setShowDeleteModal(false)}
        onDelete={() => removeQuiz()}
        loading={isDeleting}
        title="Delete Quiz"
      >
        This will permanently delete the quiz and all its questions. This action
        cannot be undone.
      </DeleteModal>
    </div>
  );
}

export default ChapterQuizDetail;
