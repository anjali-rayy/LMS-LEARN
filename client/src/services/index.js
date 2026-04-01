// Updated services/index.js with ALL fixes applied

import axiosInstance from "@/api/axiosInstance";

export async function registerService(formData) {
  const { userName, userEmail, password, role } = formData;
  const { data } = await axiosInstance.post("/auth/register", {
    userName,
    userEmail,
    password,
    role: role || "user", // Changed from "student" to match JWT token
  });
  return data;
}

export async function loginService(formData) {
  const { data } = await axiosInstance.post("/auth/login", formData);
  return data;
}

export async function checkAuthService() {
  const token = JSON.parse(sessionStorage.getItem("accessToken")); 

  if (!token) {
    return { success: false, data: null };
  }

  const { data } = await axiosInstance.get("/auth/check-auth", {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  return data;
}

export async function mediaUploadService(formData, onProgressCallback) {
  const { data } = await axiosInstance.post("/media/upload", formData, {
    onUploadProgress: (progressEvent) => {
      const percentCompleted = Math.round(
        (progressEvent.loaded * 100) / progressEvent.total
      );
      onProgressCallback(percentCompleted);
    },
  });
  return data;
}

export async function mediaDeleteService(id) {
  const { data } = await axiosInstance.delete(`/media/delete/${id}`);
  return data;
}

export async function fetchInstructorCourseListService() {
  const { data } = await axiosInstance.get(`/instructor/course/get`);
  return data;
}

export async function addNewCourseService(formData) {
  const { data } = await axiosInstance.post(`/instructor/course/add`, formData);
  return data;
}

export async function fetchInstructorCourseDetailsService(id) {
  const { data } = await axiosInstance.get(
    `/instructor/course/get/details/${id}`
  );
  return data;
}

export async function updateCourseByIdService(id, formData) {
  const { data } = await axiosInstance.put(
    `/instructor/course/update/${id}`,
    formData
  );
  return data;
}

export async function deleteCourseService(courseId) {
  const { data } = await axiosInstance.delete(
    `/instructor/course/delete/${courseId}`
  );
  return data;
}

export async function mediaBulkUploadService(formData, onProgressCallback) {
  const { data } = await axiosInstance.post("/media/bulk-upload", formData, {
    onUploadProgress: (progressEvent) => {
      const percentCompleted = Math.round(
        (progressEvent.loaded * 100) / progressEvent.total
      );
      onProgressCallback(percentCompleted);
    },
  });
  return data;
}

// FIXED: Handle undefined query parameter properly
export async function fetchStudentViewCourseListService(query = '') {
  const url = query ? `/student/course/get?${query}` : `/student/course/get`;
  const { data } = await axiosInstance.get(url);
  return data;
}

export async function fetchStudentViewCourseDetailsService(courseId) {
  const { data } = await axiosInstance.get(
    `/student/course/get/details/${courseId}`
  );
  return data;
}

export async function checkCoursePurchaseInfoService(courseId, studentId) {
  const { data } = await axiosInstance.get(
    `/student/course/purchase-info/${courseId}/${studentId}`
  );
  return data;
}

export async function createPaymentService(formData) {
  const { data } = await axiosInstance.post(`/student/order/create`, formData);
  return data;
}

export async function captureAndFinalizePaymentService(
  paymentId,
  payerId,
  orderId
) {
  const { data } = await axiosInstance.post(`/student/order/capture`, {
    paymentId,
    payerId,
    orderId,
  });
  return data;
}

export async function fetchStudentBoughtCoursesService(studentId) {
  const { data } = await axiosInstance.get(
    `/student/courses-bought/get/${studentId}`
  );
  return data;
}

export async function getCurrentCourseProgressService(userId, courseId) {
  const { data } = await axiosInstance.get(
    `/student/course-progress/get/${userId}/${courseId}`
  );
  return data;
}

export async function markLectureAsViewedService(userId, courseId, lectureId) {
  const { data } = await axiosInstance.post(
    `/student/course-progress/mark-lecture-viewed`,
    { userId, courseId, lectureId }
  );
  return data;
}

export async function resetCourseProgressService(userId, courseId) {
  const { data } = await axiosInstance.post(
    `/student/course-progress/reset-progress`,
    { userId, courseId }
  );
  return data;
}

// ============= INSTRUCTOR QUIZ SERVICES =============

export async function createQuizService(formData) {
  const { data } = await axiosInstance.post(`/instructor/quiz/add`, formData);
  return data;
}

export async function fetchInstructorQuizListService() {
  const { data } = await axiosInstance.get(`/instructor/quiz/get`);
  return data;
}

export async function fetchQuizDetailsService(quizId) {
  const { data } = await axiosInstance.get(`/instructor/quiz/get/details/${quizId}`);
  return data;
}

export async function updateQuizService(quizId, formData) {
  const { data } = await axiosInstance.put(`/instructor/quiz/update/${quizId}`, formData);
  return data;
}

export async function deleteQuizService(quizId) {
  const { data } = await axiosInstance.delete(`/instructor/quiz/delete/${quizId}`);
  return data;
}

// ============= STUDENT QUIZ SERVICES - CORRECTED =============

export async function fetchStudentQuizListService(courseId) {
  // FIXED: Changed from instructor route to proper student route
  const { data } = await axiosInstance.get(`/student/quiz/course/${courseId}`);
  return data;
}

export async function submitQuizService(quizId, answers, studentId) {
  const { data } = await axiosInstance.post(`/student/quiz/submit`, {
    quizId,
    answers,
    studentId
  });
  return data;
}

export async function fetchQuizSubmissionService(quizId, studentId) {
  const { data } = await axiosInstance.get(`/student/quiz/submission/${quizId}/${studentId}`);
  return data;
}

// ============= INSTRUCTOR ASSIGNMENT SERVICES =============

export async function createAssignmentService(formData) {
  const { data } = await axiosInstance.post(`/instructor/assignment/add`, formData);
  return data;
}

export async function fetchInstructorAssignmentListService() {
  const { data } = await axiosInstance.get(`/instructor/assignment/get`);
  return data;
}

export async function fetchAssignmentDetailsService(assignmentId) {
  const { data } = await axiosInstance.get(`/instructor/assignment/get/details/${assignmentId}`);
  return data;
}

export async function updateAssignmentService(assignmentId, formData) {
  const { data } = await axiosInstance.put(`/instructor/assignment/update/${assignmentId}`, formData);
  return data;
}

export async function deleteAssignmentService(assignmentId) {
  const { data } = await axiosInstance.delete(`/instructor/assignment/delete/${assignmentId}`);
  return data;
}

// ============= STUDENT ASSIGNMENT SERVICES - CORRECTED =============

export async function fetchStudentAssignmentListService(courseId) {
  // FIXED: Changed from instructor route to proper student route
  const { data } = await axiosInstance.get(`/student/assignment/course/${courseId}`);
  return data;
}

export async function submitAssignmentService(assignmentId, formData) {
  const { data } = await axiosInstance.post(`/student/assignment/submit/${assignmentId}`, formData);
  return data;
}

export async function fetchAssignmentSubmissionService(assignmentId, studentId) {
  const { data } = await axiosInstance.get(`/student/assignment/submission/${assignmentId}/${studentId}`);
  return data;
}

// ============= GRADING SERVICES =============

export async function fetchSubmissionsForGradingService(type, itemId) {
  const { data } = await axiosInstance.get(`/instructor/grading/${type}/${itemId}/submissions`);
  return data;
}

export async function gradeSubmissionService(submissionId, grade, feedback) {
  const { data } = await axiosInstance.post(`/instructor/grading/grade`, {
    submissionId,
    grade,
    feedback
  });
  return data;
}