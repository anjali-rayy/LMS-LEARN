const Assignment = require("../../models/Assignment");

const addNewAssignment = async (req, res) => {
  try {
    const assignmentData = req.body;
    const newlyCreatedAssignment = new Assignment(assignmentData);
    const saveAssignment = await newlyCreatedAssignment.save();

    if (saveAssignment) {
      res.status(201).json({
        success: true,
        message: "Assignment created successfully",
        data: saveAssignment,
      });
    }
  } catch (e) {
    console.log(e);
    res.status(500).json({
      success: false,
      message: "Some error occured!",
    });
  }
};

const getAllAssignments = async (req, res) => {
  try {
    const { instructorId, courseId } = req.query;
    let filter = {};
    
    if (instructorId) filter.instructorId = instructorId;
    if (courseId) filter.courseId = courseId;

    const assignmentsList = await Assignment.find(filter)
      .populate("courseId", "title")
      .populate("instructorId", "userName email")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      data: assignmentsList,
    });
  } catch (e) {
    console.log(e);
    res.status(500).json({
      success: false,
      message: "Some error occured!",
    });
  }
};

const getAssignmentDetailsByID = async (req, res) => {
  try {
    const { id } = req.params;
    const assignmentDetails = await Assignment.findById(id)
      .populate("courseId", "title")
      .populate("instructorId", "userName email");

    if (!assignmentDetails) {
      return res.status(404).json({
        success: false,
        message: "Assignment not found!",
      });
    }

    res.status(200).json({
      success: true,
      data: assignmentDetails,
    });
  } catch (e) {
    console.log(e);
    res.status(500).json({
      success: false,
      message: "Some error occured!",
    });
  }
};

const updateAssignmentByID = async (req, res) => {
  try {
    const { id } = req.params;
    const updatedAssignmentData = req.body;

    const updatedAssignment = await Assignment.findByIdAndUpdate(
      id,
      updatedAssignmentData,
      { new: true }
    ).populate("courseId", "title")
     .populate("instructorId", "userName email");

    if (!updatedAssignment) {
      return res.status(404).json({
        success: false,
        message: "Assignment not found!",
      });
    }

    res.status(200).json({
      success: true,
      message: "Assignment updated successfully",
      data: updatedAssignment,
    });
  } catch (e) {
    console.log(e);
    res.status(500).json({
      success: false,
      message: "Some error occured!",
    });
  }
};

const deleteAssignmentByID = async (req, res) => {
  try {
    const { id } = req.params;

    const deletedAssignment = await Assignment.findByIdAndDelete(id);

    if (!deletedAssignment) {
      return res.status(404).json({
        success: false,
        message: "Assignment not found!",
      });
    }

    res.status(200).json({
      success: true,
      message: "Assignment deleted successfully",
      data: deletedAssignment,
    });
  } catch (e) {
    console.log(e);
    res.status(500).json({
      success: false,
      message: "Some error occured!",
    });
  }
};

const getAssignmentsByCourse = async (req, res) => {
  try {
    const { courseId } = req.params;
    
    const assignments = await Assignment.find({ courseId, isActive: true })
      .populate("instructorId", "userName email")
      .sort({ dueDate: 1 }); // Sort by due date ascending

    res.status(200).json({
      success: true,
      data: assignments,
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
  addNewAssignment,
  getAllAssignments,
  getAssignmentDetailsByID,
  updateAssignmentByID,
  deleteAssignmentByID,
  getAssignmentsByCourse,
};