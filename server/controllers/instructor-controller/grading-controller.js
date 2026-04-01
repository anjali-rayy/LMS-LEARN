const Grade = require("../../models/Grade");
const Quiz = require("../../models/Quiz");
const Assignment = require("../../models/Assignment");

const addOrUpdateGrade = async (req, res) => {
  try {
    const {
      studentId,
      courseId,
      instructorId,
      itemType,
      itemId,
      score,
      maxScore,
      feedback,
      submissionId,
      isReleased
    } = req.body;

    // Check if grade already exists for this student and item
    const existingGrade = await Grade.findOne({
      studentId,
      itemType,
      itemId
    });

    let grade;

    if (existingGrade) {
      // Update existing grade
      grade = await Grade.findByIdAndUpdate(
        existingGrade._id,
        {
          score,
          maxScore,
          feedback,
          isReleased,
          gradedAt: new Date()
        },
        { new: true }
      ).populate("studentId", "userName email")
       .populate("courseId", "title")
       .populate("instructorId", "userName email");
    } else {
      // Create new grade
      const newGrade = new Grade({
        studentId,
        courseId,
        instructorId,
        itemType,
        itemId,
        score,
        maxScore,
        feedback,
        submissionId,
        isReleased
      });

      grade = await newGrade.save();
      await grade.populate("studentId", "userName email");
      await grade.populate("courseId", "title");
      await grade.populate("instructorId", "userName email");
    }

    res.status(200).json({
      success: true,
      message: existingGrade ? "Grade updated successfully" : "Grade added successfully",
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

const getGradesByInstructor = async (req, res) => {
  try {
    const { instructorId, courseId, itemType } = req.query;
    let filter = { instructorId };
    
    if (courseId) filter.courseId = courseId;
    if (itemType) filter.itemType = itemType;

    const grades = await Grade.find(filter)
      .populate("studentId", "userName email")
      .populate("courseId", "title")
      .populate("itemId")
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
    const { itemType } = req.query;

    let filter = { courseId };
    if (itemType) filter.itemType = itemType;

    const grades = await Grade.find(filter)
      .populate("studentId", "userName email")
      .populate("itemId")
      .sort({ studentId: 1, createdAt: -1 });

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

const getGradesByStudent = async (req, res) => {
  try {
    const { studentId, courseId } = req.params;

    const grades = await Grade.find({ studentId, courseId })
      .populate("itemId")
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

const releaseGrades = async (req, res) => {
  try {
    const { gradeIds } = req.body; // Array of grade IDs

    const updatedGrades = await Grade.updateMany(
      { _id: { $in: gradeIds } },
      { isReleased: true },
      { new: true }
    );

    res.status(200).json({
      success: true,
      message: "Grades released successfully",
      data: updatedGrades,
    });
  } catch (e) {
    console.log(e);
    res.status(500).json({
      success: false,
      message: "Some error occured!",
    });
  }
};

const deleteGrade = async (req, res) => {
  try {
    const { id } = req.params;

    const deletedGrade = await Grade.findByIdAndDelete(id);

    if (!deletedGrade) {
      return res.status(404).json({
        success: false,
        message: "Grade not found!",
      });
    }

    res.status(200).json({
      success: true,
      message: "Grade deleted successfully",
      data: deletedGrade,
    });
  } catch (e) {
    console.log(e);
    res.status(500).json({
      success: false,
      message: "Some error occured!",
    });
  }
};

const getGradebookSummary = async (req, res) => {
  try {
    const { courseId } = req.params;

    // Get all students' grades for this course
    const grades = await Grade.find({ courseId })
      .populate("studentId", "userName email")
      .populate("itemId")
      .sort({ studentId: 1 });

    // Group grades by student
    const gradebook = {};
    grades.forEach(grade => {
      const studentId = grade.studentId._id.toString();
      if (!gradebook[studentId]) {
        gradebook[studentId] = {
          student: grade.studentId,
          grades: [],
          totalPoints: 0,
          maxTotalPoints: 0,
          overallPercentage: 0
        };
      }
      
      gradebook[studentId].grades.push(grade);
      gradebook[studentId].totalPoints += grade.score;
      gradebook[studentId].maxTotalPoints += grade.maxScore;
    });

    // Calculate overall percentages
    Object.values(gradebook).forEach(student => {
      if (student.maxTotalPoints > 0) {
        student.overallPercentage = (student.totalPoints / student.maxTotalPoints) * 100;
      }
    });

    res.status(200).json({
      success: true,
      data: Object.values(gradebook),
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
  addOrUpdateGrade,
  getGradesByInstructor,
  getGradesByCourse,
  getGradesByStudent,
  releaseGrades,
  deleteGrade,
  getGradebookSummary,
};