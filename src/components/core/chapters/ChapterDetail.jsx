import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useParams, useSearchParams } from "react-router-dom";
import useIsJee from "../../../hooks/useIsJee";
import CustomButton from "../../common/CustomButton";
import TabSelector from "../../common/TabSelector";
import { getChapterBySlug } from "../../../services/operations/chapterAPI";
import KeywordSection from "./keyword-revisions/KeywordSection";
import LectureSection from "./audio-lectures/LectureSection";
import ChapterQuizList from "./quizzes/ChapterQuizList";
import QuestionsSection from "./quizzes/QuestionsSection";
import QuizSection from "./quizzes/QuizSection";

const TABS = [
  { title: "Lecture" },
  { title: "Key Terms" },
  { title: "Quiz & Questions" },
];

function ChapterDetail() {
  // Tab lives in the URL so returning from a quiz page lands on it
  const [searchParams, setSearchParams] = useSearchParams();
  const selectedTab = Number(searchParams.get("tab")) || 0;
  const setSelectedTab = (tab) =>
    setSearchParams(tab ? { tab: String(tab) } : {}, { replace: true });
  const [showCreateQuiz, setShowCreateQuiz] = useState(false);
  const { chapterSlug } = useParams();
  const isJee = useIsJee();

  const { data: response, isLoading } = useQuery({
    queryKey: ["chapter", chapterSlug],
    queryFn: () => getChapterBySlug(chapterSlug),
    enabled: !!chapterSlug,
  });

  const chapter = response?.data;
  const chapterId = chapter?.id;

  if (isLoading) {
    return (
      <div className="animate-pulse">
        <div className="h-8 w-64 rounded-lg bg-gray-200 md:h-9" />
        <div className="mt-6 flex gap-3">
          {TABS.map((tab) => (
            <div
              key={tab.title}
              className="h-10 w-32 rounded-full bg-gray-200"
            />
          ))}
        </div>
        <div className="mt-4 h-64 w-full rounded-2xl bg-gray-200" />
      </div>
    );
  }

  return (
    <div>
      {/* Header */}
      <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="font-roboto text-text text-xl font-semibold md:text-3xl">
          {chapter?.name ?? chapterSlug}
        </h1>
        {isJee && chapterId && selectedTab === 2 && (
          <CustomButton
            title="Add Quiz"
            iconName="Plus"
            onClick={() => setShowCreateQuiz(true)}
          />
        )}
      </div>

      {chapterId && (
        <div className="mt-6 flex flex-col gap-4">
          <div className="overflow-x-auto">
            <TabSelector
              options={TABS}
              selectedTab={selectedTab}
              onTabChange={setSelectedTab}
            />
          </div>
          {selectedTab === 0 && (
            <LectureSection chapterId={chapterId} chapterName={chapter?.name} />
          )}
          {selectedTab === 1 && <KeywordSection chapterId={chapterId} />}
          {selectedTab === 2 && isJee && (
            <ChapterQuizList
              chapterId={chapterId}
              chapterName={chapter?.name}
              subject={chapter?.subject}
              createOpen={showCreateQuiz}
              onCreateClose={() => setShowCreateQuiz(false)}
            />
          )}
          {selectedTab === 2 && !isJee && (
            <>
              <QuizSection
                chapterId={chapterId}
                chapterName={chapter?.name}
                subject={chapter?.subject}
              />
              <QuestionsSection chapterId={chapterId} />
            </>
          )}
        </div>
      )}
    </div>
  );
}

export default ChapterDetail;
