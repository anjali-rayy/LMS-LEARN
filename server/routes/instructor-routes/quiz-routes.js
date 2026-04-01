const express = require("express");
const authenticate = require("../../middleware/auth-middleware"); // Add this line
const {
  addNewQuiz,
  getAllQuizzes,
  getQuizDetailsByID,
  updateQuizByID,
  deleteQuizByID,
  getQuizzesByCourse,
} = require("../../controllers/instructor-controller/quiz-controller");

const router = express.Router();

// Add authenticate middleware to all routes that need user info
router.post("/add", authenticate, addNewQuiz);
router.get("/get", authenticate, getAllQuizzes);              // ← This was missing authenticate
router.get("/get/details/:id", authenticate, getQuizDetailsByID);
router.get("/course/:courseId", getQuizzesByCourse);         // This one might not need auth
router.put("/update/:id", authenticate, updateQuizByID);
router.delete("/delete/:id", authenticate, deleteQuizByID);

module.exports = router;