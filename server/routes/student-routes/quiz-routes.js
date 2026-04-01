const express = require("express");
const {
  getAvailableQuizzes,
  getQuizForTaking,
  submitQuizAttempt,
  getQuizAttempts,
} = require("../../controllers/student-controller/quiz-controller");

const router = express.Router();

router.get("/available", getAvailableQuizzes);
router.get("/take/:id", getQuizForTaking);
router.post("/submit/:id", submitQuizAttempt);
router.get("/attempts", getQuizAttempts);

module.exports = router;
