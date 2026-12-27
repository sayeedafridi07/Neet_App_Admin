import { Navigate, Route, Routes, useLocation } from "react-router-dom";
import Admin from "./components/core/admin/Admin";
import Analytics from "./components/core/analytics/Analytics";
import Apps from "./components/core/apps/Apps";
import AppScope from "./components/core/apps/AppScope";
import OpenRoute from "./components/core/auth/OpenRoute";
import PrivateRoute from "./components/core/auth/PrivateRoute";
import ChapterDetail from "./components/core/chapters/ChapterDetail";
import Chapters from "./components/core/chapters/Chapters";
import ChapterQuizDetail from "./components/core/chapters/quizzes/ChapterQuizDetail";
import Classes from "./components/core/classes/Classes";
import Dashboard from "./components/core/dashboard/Dashboard";
import Student from "./components/core/student/Student";
import Subjects from "./components/core/subjects/Subjects";
import TestSeries from "./components/core/test-series/TestSeries";
import TestSeriesDetail from "./components/core/test-series/TestSeriesDetail";
import SupportTickets from "./components/core/support/SupportTickets";
import Notifications from "./components/core/notifications/Notifications";
import Subscriptions from "./components/core/subscriptions/Subscriptions";
import Layout from "./components/layout/Layout";
import { usePermissions } from "./hooks/usePermissions";
import Login from "./pages/Login";
import NotFound from "./pages/NotFound";
import SelectApp from "./pages/SelectApp";

function App() {
  // Re-render on navigation so the role is re-read after login
  useLocation();
  const { isSuperAdmin } = usePermissions();

  return (
    <Routes>
      {/* Public Route */}
      <Route
        path="/login"
        element={
          <OpenRoute>
            <Login />
          </OpenRoute>
        }
      />

      {/* Private Routes */}
      <Route
        path="/"
        element={
          <PrivateRoute>
            <SelectApp />
          </PrivateRoute>
        }
      />

      <Route
        path="/:appSlug"
        element={
          <PrivateRoute>
            <AppScope />
          </PrivateRoute>
        }
      >
        <Route index element={<Navigate to="dashboard" replace />} />

        <Route path="dashboard" element={<Layout />}>
          {/* Dashboard Home */}
          <Route index element={<Dashboard />} />

          {isSuperAdmin && (
            <>
              <Route path="admins" element={<Admin />} />
              <Route path="apps" element={<Apps />} />
              {/* <Route path="courses/manage-course" element={<ManageCourse />} /> */}
            </>
          )}

          <Route path="students" element={<Student />} />
          <Route path="analytics" element={<Analytics />} />

          <Route path="classes" element={<Classes />} />
          <Route path="subjects" element={<Subjects />} />
          <Route path="chapters" element={<Chapters />} />
          <Route path="chapters/:chapterSlug" element={<ChapterDetail />} />
          <Route
            path="chapters/:chapterSlug/:quizId"
            element={<ChapterQuizDetail />}
          />

          <Route path="test-series" element={<TestSeries />} />
          <Route path="test-series/:quizId" element={<TestSeriesDetail />} />

          <Route path="subscriptions" element={<Subscriptions />} />

          <Route path="support" element={<SupportTickets />} />

          <Route path="notifications" element={<Notifications />} />
        </Route>
      </Route>

      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}

export default App;
