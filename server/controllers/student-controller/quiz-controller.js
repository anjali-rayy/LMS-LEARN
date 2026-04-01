const Quiz = require("../../models/Quiz");
const Grade = require("../../models/Grade");

const getAvailableQuizzes = async (req, res) => {
  try {
    const { courseId } = req.query;
    let filter = { isActive: true };
    
    if (courseId) filter.courseId = courseId;

    // Get quizzes without correct answers for security
    const quizzes = await Quiz.find(filter, {
      title: 1,
      description: 1,
      courseId: 1,
      timeLimit: 1,
      totalPoints: 1,
      dueDate: 1,
      allowMultipleAttempts: 1,
      'questions.question': 1,
      'questions.options': 1,
      'questions.points': 1,
      createdAt: 1
    })
    .populate("courseId", "title")
    .populate("instructorId", "userName")
    .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      data: quizzes,
    });
  } catch (e) {
    console.log(e);
    res.status(500).json({
      success: false,
      message: "Some error occured!",
    });
  }
};

const getQuizForTaking = async (req, res) => {
  try {
    const { id } = req.params;
    const { studentId } = req.query;

    // Check if student has already taken this quiz (if multiple attempts not allowed)
    const existingAttempt = await Grade.findOne({
      studentId,
      itemType: 'quiz',
      itemId: id
    });

    const quiz = await Quiz.findById(id, {
      title: 1,
      description: 1,
      courseId: 1,
      timeLimit: 1,
      totalPoints: 1,
      allowMultipleAttempts: 1,
      'questions.question': 1,
      'questions.options': 1,
      'questions.points': 1,
      'questions._id': 1
    }).populate("courseId", "title");

    if (!quiz || !quiz.isActive) {
      return res.status(404).json({
        success: false,
        message: "Quiz not found or not active!",
      });
    }

    // Check if quiz is still available (due date)
    if (quiz.dueDate && new Date() > new Date(quiz.dueDate)) {
      return res.status(403).json({
        success: false,
        message: "Quiz due date has passed!",
      });
    }

    // Check if student can take quiz again
    if (existingAttempt && !quiz.allowMultipleAttempts) {
      return res.status(403).json({
        success: false,
        message: "You have already completed this quiz and multiple attempts are not allowed!",
      });
    }

    res.status(200).json({
      success: true,
      data: quiz,
      hasExistingAttempt: !!existingAttempt,
    });
  } catch (e) {
    console.log(e);
    res.status(500).json({
      success: false,
      message: "Some error occured!",
    });
  }
};

const submitQuizAttempt = async (req, res) => {
  try {
    const { id } = req.params;
    const { studentId, answers, timeSpent } = req.body;

    // Get the full quiz with correct answers
    const quiz = await Quiz.findById(id);

    if (!quiz || !quiz.isActive) {
      return res.status(404).json({
        success: false,
        message: "Quiz not found or not active!",
      });
    }

    // Check if quiz is still available (due date)
    if (quiz.dueDate && new Date() > new Date(quiz.dueDate)) {
      return res.status(403).json({
        success: false,
        message: "Quiz due date has passed!",
      });
    }

    // Calculate score
    let totalScore = 0;
    let correctAnswers = 0;
    const results = [];

    quiz.questions.forEach((question, index) => {
      const studentAnswer = answers[index];
      const isCorrect = studentAnswer === question.correctAnswer;
      
      if (isCorrect) {
        totalScore += question.points;
        correctAnswers++;
      }

      results.push({
        questionIndex: index,
        studentAnswer,
        correctAnswer: question.correctAnswer,
        isCorrect,
        points: isCorrect ? question.points : 0,
        maxPoints: question.points
      });
    });

    // Save or update grade
    const existingGrade = await Grade.findOne({
      studentId,
      itemType: 'quiz',
      itemId: id
    });

    let grade;
    if (existingGrade && quiz.allowMultipleAttempts) {
      // Update existing grade if better score or always update based on your preference
      if (totalScore > existingGrade.score) {
        grade = await Grade.findByIdAndUpdate(
          existingGrade._id,
          {
            score: totalScore,
            maxScore: quiz.totalPoints,
            gradedAt: new Date(),
            isReleased: quiz.showResultsImmediately
          },
          { new: true }
        );
      } else {
        grade = existingGrade;
      }
    } else if (!existingGrade) {
      // Create new grade record
      const newGrade = new Grade({
        studentId,
        courseId: quiz.courseId,
        instructorId: quiz.instructorId,
        itemType: 'quiz',
        itemId: id,
        score: totalScore,
        maxScore: quiz.totalPoints,
        isReleased: quiz.showResultsImmediately
      });
      grade = await newGrade.save();
    } else {
      return res.status(403).json({
        success: false,
        message: "You have already completed this quiz!",
      });
    }

    // Prepare response based on quiz settings
    let responseData = {
      submitted: true,
      timeSpent,
      totalQuestions: quiz.questions.length,
      grade: {
        score: grade.score,
        maxScore: grade.maxScore,
        percentage: grade.percentage,
        letterGrade: grade.letterGrade
      }
    };

    // Include detailed results only if instructor allows immediate results
    if (quiz.showResultsImmediately) {
      responseData.results = results;
      responseData.correctAnswers = correctAnswers;
    }

    res.status(200).json({
      success: true,
      message: "Quiz submitted successfully",
      data: responseData,
    });
  } catch (e) {
    console.log(e);
    res.status(500).json({
      success: false,
      message: "Some error occured!",
    });
  }
};

const getQuizAttempts = async (req, res) => {
  try {
    const { studentId } = req.query;

    const attempts = await Grade.find({
      studentId,
      itemType: 'quiz',
      isReleased: true
    })
    .populate({
      path: 'itemId',
      select: 'title description courseId',
      populate: {
        path: 'courseId',
        select: 'title'
      }
    })
    .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      data: attempts,
    });
  } catch (e) {
    console.log(e);
    res.status(500).json({
      success: false,
      message: "Some error occured!",
    });
  }
};

module.exports = {
  getAvailableQuizzes,
  getQuizForTaking,
  submitQuizAttempt,
  getQuizAttempts,
};