import {
  courseCurriculumInitialFormData,
  courseLandingInitialFormData,
} from "@/config";
import { deleteCourseService, fetchInstructorCourseListService } from "@/services";
import { createContext, useState } from "react";

export const InstructorContext = createContext(null);

export default function InstructorProvider({ children }) {
  const [courseLandingFormData, setCourseLandingFormData] = useState(
    courseLandingInitialFormData
  );
  const [courseCurriculumFormData, setCourseCurriculumFormData] = useState(
    courseCurriculumInitialFormData
  );
  const [mediaUploadProgress, setMediaUploadProgress] = useState(false);
  const [mediaUploadProgressPercentage, setMediaUploadProgressPercentage] =
    useState(0);
  const [instructorCoursesList, setInstructorCoursesList] = useState([]);
  const [currentEditedCourseId, setCurrentEditedCourseId] = useState(null);

  // ✅ DELETE COURSE
  const deleteCourse = async (courseId) => {
    try {
      const response = await deleteCourseService(courseId);
      return response;
    } catch (error) {
      console.error("Error deleting course:", error);
      throw error;
    }
  };

  // ✅ FETCH COURSES
  const fetchInstructorCourses = async () => {
    try {
      const response = await fetchInstructorCourseListService();
      setInstructorCoursesList(response?.data || []);
      return response?.data || [];
    } catch (error) {
      console.error("Error fetching instructor courses:", error);
      throw error;
    }
  };

  return (
    <InstructorContext.Provider
      value={{
        courseLandingFormData,
        setCourseLandingFormData,
        courseCurriculumFormData,
        setCourseCurriculumFormData,
        mediaUploadProgress,
        setMediaUploadProgress,
        mediaUploadProgressPercentage,
        setMediaUploadProgressPercentage,
        instructorCoursesList,
        setInstructorCoursesList,
        currentEditedCourseId,
        setCurrentEditedCourseId,
        deleteCourse,
        fetchInstructorCourses,
      }}
    >
      {children}
    </InstructorContext.Provider>
  );
}
