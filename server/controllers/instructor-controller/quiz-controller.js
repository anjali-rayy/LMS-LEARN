// controllers/quiz-controller.js
const Quiz = require("../../models/Quiz");

/**
 * Add a new quiz
 */
const addNewQuiz = async (req, res) => {
  try {
    const quizData = req.body;

    if (!req.user?._id) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized! User not found.",
      });
    }

    quizData.instructorId = req.user._id;

    const newlyCreatedQuiz = new Quiz(quizData);
    const saveQuiz = await newlyCreatedQuiz.save();

    res.status(201).json({
      success: true,
      message: "Quiz created successfully",
      data: saveQuiz,
    });
  } catch (e) {
    console.error("❌ Error in addNewQuiz:", e);
    res.status(500).json({
      success: false,
      message: "Some error occurred! " + e.message,
    });
  }
};

/**
 * Get all quizzes (by instructor or course)
 */
const getAllQuizzes = async (req, res) => {
  try {
    console.log("📝 getAllQuizzes called");
    console.log("👤 req.user:", req.user);
    console.log("🔍 req.query:", req.query);

    const { instructorId, courseId } = req.query;
    let filter = {};

    filter.instructorId = instructorId || req.user?._id;
    if (courseId) filter.courseId = courseId;

    console.log("🎯 Filter being used:", filter);

    const quizzesList = await Quiz.find(filter)
      .populate("courseId", "title")
      .populate("instructorId", "userName email")
      .sort({ createdAt: -1 });

    console.log("📊 Quizzes found:", quizzesList.length);

    res.status(200).json({
      success: true,
      data: quizzesList,
    });
  } catch (e) {
    console.error("❌ Error in getAllQuizzes:", e);
    res.status(500).json({
      success: false,
      message: "Some error occurred! " + e.message,
    });
  }
};

/**
 * Get quiz details by ID
 */
const getQuizDetailsByID = async (req, res) => {
  try {
    const { id } = req.params;

    const quizDetails = await Quiz.findById(id)
      .populate("courseId", "title")
      .populate("instructorId", "userName email");

    if (!quizDetails) {
      return res.status(404).json({
        success: false,
        message: "Quiz not found!",
      });
    }

    res.status(200).json({
      success: true,
      data: quizDetails,
    });
  } catch (e) {
    console.error("❌ Error in getQuizDetailsByID:", e);
    res.status(500).json({
      success: false,
      message: "Some error occurred! " + e.message,
    });
  }
};

/**
 * Update quiz by ID
 */
const updateQuizByID = async (req, res) => {
  try {
    const { id } = req.params;
    const updatedQuizData = req.body;

    const updatedQuiz = await Quiz.findByIdAndUpdate(id, updatedQuizData, {
      new: true,
    })
      .populate("courseId", "title")
      .populate("instructorId", "userName email");

    if (!updatedQuiz) {
      return res.status(404).json({
        success: false,
        message: "Quiz not found!",
      });
    }

    res.status(200).json({
      success: true,
      message: "Quiz updated successfully",
      data: updatedQuiz,
    });
  } catch (e) {
    console.error("❌ Error in updateQuizByID:", e);
    res.status(500).json({
      success: false,
      message: "Some error occurred! " + e.message,
    });
  }
};

/**
 * Delete quiz by ID
 */
const deleteQuizByID = async (req, res) => {
  try {
    const { id } = req.params;

    const deletedQuiz = await Quiz.findByIdAndDelete(id);

    if (!deletedQuiz) {
      return res.status(404).json({
        success: false,
        message: "Quiz not found!",
      });
    }

    res.status(200).json({
      success: true,
      message: "Quiz deleted successfully",
      data: deletedQuiz,
    });
  } catch (e) {
    console.error("❌ Error in deleteQuizByID:", e);
    res.status(500).json({
      success: false,
      message: "Some error occurred! " + e.message,
    });
  }
};

/**
 * Get quizzes by course ID
 */
const getQuizzesByCourse = async (req, res) => {
  try {
    const { courseId } = req.params;

    const quizzes = await Quiz.find({ courseId, isActive: true })
      .populate("instructorId", "userName email")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      data: quizzes,
    });
  } catch (e) {
    console.error("❌ Error in getQuizzesByCourse:", e);
    res.status(500).json({
      success: false,
      message: "Some error occurred! " + e.message,
    });
  }
};

module.exports = {
  addNewQuiz,
  getAllQuizzes,
  getQuizDetailsByID,
  updateQuizByID,
  deleteQuizByID,
  getQuizzesByCourse,
};
