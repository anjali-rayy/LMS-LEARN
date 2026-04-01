const express = require("express");
const {
  getMyGrades,
  getGradesByCourse,
  getGradeDetails,
  getCourseGradeSummary,
} = require("../../controllers/student-controller/grades-controller");

const router = express.Router();

router.get("/my", getMyGrades);
router.get("/course/:courseId", getGradesByCourse);
router.get("/details/:id", getGradeDetails);
router.get("/summary", getCourseGradeSummary);

module.exports = router;