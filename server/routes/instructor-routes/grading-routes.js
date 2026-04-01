const express = require("express");
const {
  addOrUpdateGrade,
  getGradesByInstructor,
  getGradesByCourse,
  getGradesByStudent,
  releaseGrades,
  deleteGrade,
  getGradebookSummary,
} = require("../../controllers/instructor-controller/grading-controller");

const router = express.Router();

router.post("/add", addOrUpdateGrade);
router.put("/update", addOrUpdateGrade); // Same function handles both add and update
router.get("/get", getGradesByInstructor);
router.get("/course/:courseId", getGradesByCourse);
router.get("/student/:studentId/:courseId", getGradesByStudent);
router.get("/gradebook/:courseId", getGradebookSummary);
router.put("/release", releaseGrades);
router.delete("/delete/:id", deleteGrade);

module.exports = router;
