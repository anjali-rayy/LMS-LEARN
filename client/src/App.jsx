import { Route, Routes } from "react-router-dom";
import AuthPage from "./pages/auth";
import RouteGuard from "./components/route-guard";
import { useContext } from "react";
import { AuthContext } from "./context/auth-context";
import InstructorDashboardpage from "./pages/instructor";
import StudentViewCommonLayout from "./components/student-view/common-layout";
import StudentHomePage from "./pages/student/home";
import NotFoundPage from "./pages/not-found";
import AddNewCoursePage from "./pages/instructor/add-new-course";
import StudentViewCoursesPage from "./pages/student/courses";
import StudentViewCourseDetailsPage from "./pages/student/course-details";
import PaypalPaymentReturnPage from "./pages/student/payment-return";
import StudentCoursesPage from "./pages/student/student-courses";
import StudentViewCourseProgressPage from "./pages/student/course-progress";
import AddNewQuiz from "@/components/instructor-view/quizzes/add-new-quiz";
import QuizzesPage from "@/components/instructor-view/quizzes";
import QuizAssignmentProvider from "./context/quiz-assignment-context";
import StudentQuizzesPage from "./components/student-view/quizzes";
import StudentAssignmentsPage from "./components/student-view/assignments";

// assignment pages — create these similar to add-new-course.jsx
import AddNewAssignmentPage from "./pages/instructor/add-new-assignment";

function App() {
  const { auth } = useContext(AuthContext);

  return (
    <QuizAssignmentProvider>
      <Routes>
        <Route
          path="/auth"
          element={
            <RouteGuard
              element={<AuthPage />}
              authenticated={auth?.authenticate}
              user={auth?.user}
            />
          }
        />
        <Route
          path="/instructor"
          element={
            <RouteGuard
              element={<InstructorDashboardpage />}
              authenticated={auth?.authenticate}
              user={auth?.user}
            />
          }
        />
        <Route
          path="/instructor/create-new-course"
          element={
            <RouteGuard
              element={<AddNewCoursePage />}
              authenticated={auth?.authenticate}
              user={auth?.user}
            />
          }
        />
        <Route
          path="/instructor/edit-course/:courseId"
          element={
            <RouteGuard
              element={<AddNewCoursePage />}
              authenticated={auth?.authenticate}
              user={auth?.user}
            />
          }
        />
        {/* assignment routes */}
        <Route
          path="/instructor/create-new-assignment"
          element={
            <RouteGuard
              element={<AddNewAssignmentPage />}
              authenticated={auth?.authenticate}
              user={auth?.user}
            />
          }
        />
        <Route
          path="/instructor/edit-assignment/:assignmentId"
          element={
            <RouteGuard
              element={<AddNewAssignmentPage />}
              authenticated={auth?.authenticate}
              user={auth?.user}
            />
          }
        />
        <Route
          path="/instructor/quizzes"
          element={
            <RouteGuard
              element={<QuizzesPage />}
              authenticated={auth?.authenticate}
              user={auth?.user}
            />
          }
        />
        <Route
          path="/instructor/quizzes/add"
          element={
            <RouteGuard
              element={<AddNewQuiz />}
              authenticated={auth?.authenticate}
              user={auth?.user}
            />
          }
        />
        <Route
          path="/instructor/quizzes/edit/:quizId"
          element={
            <RouteGuard
              element={<AddNewQuiz />}
              authenticated={auth?.authenticate}
              user={auth?.user}
            />
          }
        />
        <Route
          path="/"
          element={
            <RouteGuard
              element={<StudentViewCommonLayout />}
              authenticated={auth?.authenticate}
              user={auth?.user}
            />
          }
        >
          <Route path="" element={<StudentHomePage />} />
          <Route path="home" element={<StudentHomePage />} />
          <Route path="courses" element={<StudentViewCoursesPage />} />
          <Route path="course/details/:id" element={<StudentViewCourseDetailsPage />} />
          <Route path="payment-return" element={<PaypalPaymentReturnPage />} />
          <Route path="student-courses" element={<StudentCoursesPage />} />
          <Route path="course-progress/:id" element={<StudentViewCourseProgressPage />} />
          <Route path="quizzes" element={<StudentQuizzesPage />} />
          <Route path="assignments" element={<StudentAssignmentsPage />} />
        </Route>
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </QuizAssignmentProvider>
  );
}

export default App;