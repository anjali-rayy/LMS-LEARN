const Grade = require("../../models/Grade");

const getMyGrades = async (req, res) => {
  try {
    const { studentId, courseId } = req.query;
    let filter = { studentId, isReleased: true };
    
    if (courseId) filter.courseId = courseId;

    const grades = await Grade.find(filter)
      .populate({
        path: 'itemId',
        select: 'title description dueDate'
      })
      .populate("courseId", "title")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      data: grades,
    });
  } catch (e) {
    console.log(e);
    res.status(500).json({
      success: false,
      message: "Some error occured!",
    });
  }
};

const getGradesByCourse = async (req, res) => {
  try {
    const { courseId } = req.params;
    const { studentId } = req.query;

    const grades = await Grade.find({ 
      studentId, 
      courseId, 
      isReleased: true 
    })
    .populate({
      path: 'itemId',
      select: 'title description dueDate'
    })
    .sort({ createdAt: -1 });

    // Calculate course statistics
    let totalPoints = 0;
    let maxTotalPoints = 0;
    let quizGrades = [];
    let assignmentGrades = [];

    grades.forEach(grade => {
      totalPoints += grade.score;
      maxTotalPoints += grade.maxScore;
      
      if (grade.itemType === 'quiz') {
        quizGrades.push(grade);
      } else if (grade.itemType === 'assignment') {
        assignmentGrades.push(grade);
      }
    });

    const overallPercentage = maxTotalPoints > 0 ? (totalPoints / maxTotalPoints) * 100 : 0;

    // Calculate letter grade
    let overallLetterGrade;
    if (overallPercentage >= 97) overallLetterGrade = 'A+';
    else if (overallPercentage >= 93) overallLetterGrade = 'A';
    else if (overallPercentage >= 90) overallLetterGrade = 'A-';
    else if (overallPercentage >= 87) overallLetterGrade = 'B+';
    else if (overallPercentage >= 83) overallLetterGrade = 'B';
    else if (overallPercentage >= 80) overallLetterGrade = 'B-';
    else if (overallPercentage >= 77) overallLetterGrade = 'C+';
    else if (overallPercentage >= 73) overallLetterGrade = 'C';
    else if (overallPercentage >= 70) overallLetterGrade = 'C-';
    else if (overallPercentage >= 67) overallLetterGrade = 'D+';
    else if (overallPercentage >= 60) overallLetterGrade = 'D';
    else overallLetterGrade = 'F';

    res.status(200).json({
      success: true,
      data: {
        grades,
        summary: {
          totalPoints,
          maxTotalPoints,
          overallPercentage: parseFloat(overallPercentage.toFixed(2)),
          overallLetterGrade,
          quizCount: quizGrades.length,
          assignmentCount: assignmentGrades.length,
          totalGradedItems: grades.length
        },
        quizGrades,
        assignmentGrades
      },
    });
  } catch (e) {
    console.log(e);
    res.status(500).json({
      success: false,
      message: "Some error occured!",
    });
  }
};

const getGradeDetails = async (req, res) => {
  try {
    const { id } = req.params;
    const { studentId } = req.query;

    const grade = await Grade.findOne({ 
      _id: id, 
      studentId, 
      isReleased: true 
    })
    .populate({
      path: 'itemId',
      select: 'title description dueDate questions maxPoints'
    })
    .populate("courseId", "title");

    if (!grade) {
      return res.status(404).json({
        success: false,
        message: "Grade not found or not released!",
      });
    }

    res.status(200).json({
      success: true,
      data: grade,
    });
  } catch (e) {
    console.log(e);
    res.status(500).json({
      success: false,
      message: "Some error occured!",
    });
  }
};

const getCourseGradeSummary = async (req, res) => {
  try {
    const { studentId } = req.query;

    // Get all courses where student has grades
    const grades = await Grade.find({ 
      studentId, 
      isReleased: true 
    })
    .populate("courseId", "title")
    .sort({ courseId: 1, createdAt: -1 });

    // Group grades by course
    const courseGrades = {};
    
    grades.forEach(grade => {
      const courseId = grade.courseId._id.toString();
      
      if (!courseGrades[courseId]) {
        courseGrades[courseId] = {
          course: grade.courseId,
          grades: [],
          totalPoints: 0,
          maxTotalPoints: 0,
          overallPercentage: 0,
          letterGrade: '',
          quizCount: 0,
          assignmentCount: 0
        };
      }
      
      courseGrades[courseId].grades.push(grade);
      courseGrades[courseId].totalPoints += grade.score;
      courseGrades[courseId].maxTotalPoints += grade.maxScore;
      
      if (grade.itemType === 'quiz') {
        courseGrades[courseId].quizCount++;
      } else if (grade.itemType === 'assignment') {
        courseGrades[courseId].assignmentCount++;
      }
    });

    // Calculate overall percentages and letter grades for each course
    Object.values(courseGrades).forEach(course => {
      if (course.maxTotalPoints > 0) {
        course.overallPercentage = parseFloat(((course.totalPoints / course.maxTotalPoints) * 100).toFixed(2));
        
        // Calculate letter grade
        if (course.overallPercentage >= 97) course.letterGrade = 'A+';
        else if (course.overallPercentage >= 93) course.letterGrade = 'A';
        else if (course.overallPercentage >= 90) course.letterGrade = 'A-';
        else if (course.overallPercentage >= 87) course.letterGrade = 'B+';
        else if (course.overallPercentage >= 83) course.letterGrade = 'B';
        else if (course.overallPercentage >= 80) course.letterGrade = 'B-';
        else if (course.overallPercentage >= 77) course.letterGrade = 'C+';
        else if (course.overallPercentage >= 73) course.letterGrade = 'C';
        else if (course.overallPercentage >= 70) course.letterGrade = 'C-';
        else if (course.overallPercentage >= 67) course.letterGrade = 'D+';
        else if (course.overallPercentage >= 60) course.letterGrade = 'D';
        else course.letterGrade = 'F';
      }
    });

    res.status(200).json({
      success: true,
      data: Object.values(courseGrades),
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
  getMyGrades,
  getGradesByCourse,
  getGradeDetails,
  getCourseGradeSummary,
};