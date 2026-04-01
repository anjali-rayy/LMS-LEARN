const Assignment = require("../../models/Assignment");
const AssignmentSubmission = require("../../models/AssignmentSubmission");

const getAvailableAssignments = async (req, res) => {
  try {
    const { courseId } = req.query;
    let filter = { isActive: true };
    
    if (courseId) filter.courseId = courseId;

    const assignments = await Assignment.find(filter)
      .populate("courseId", "title")
      .populate("instructorId", "userName")
      .sort({ dueDate: 1 }); // Sort by due date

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

const getAssignmentDetails = async (req, res) => {
  try {
    const { id } = req.params;
    const { studentId } = req.query;

    const assignment = await Assignment.findById(id)
      .populate("courseId", "title")
      .populate("instructorId", "userName email");

    if (!assignment || !assignment.isActive) {
      return res.status(404).json({
        success: false,
        message: "Assignment not found or not active!",
      });
    }

    // Check if student has already submitted
    const existingSubmission = await AssignmentSubmission.findOne({
      assignmentId: id,
      studentId
    });

    res.status(200).json({
      success: true,
      data: {
        ...assignment.toObject(),
        hasSubmission: !!existingSubmission,
        submission: existingSubmission || null,
        isOverdue: new Date() > new Date(assignment.dueDate)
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

const submitAssignment = async (req, res) => {
  try {
    const { id } = req.params;
    const { studentId, submissionText, attachments } = req.body;

    const assignment = await Assignment.findById(id);

    if (!assignment || !assignment.isActive) {
      return res.status(404).json({
        success: false,
        message: "Assignment not found or not active!",
      });
    }

    // Check if late submission is allowed
    const isLate = new Date() > new Date(assignment.dueDate);
    if (isLate && !assignment.allowLateSubmission) {
      return res.status(403).json({
        success: false,
        message: "Late submissions are not allowed for this assignment!",
      });
    }

    // Check if student has already submitted
    const existingSubmission = await AssignmentSubmission.findOne({
      assignmentId: id,
      studentId
    });

    if (existingSubmission) {
      return res.status(403).json({
        success: false,
        message: "You have already submitted this assignment!",
      });
    }

    // Create submission
    const submission = new AssignmentSubmission({
      assignmentId: id,
      studentId,
      courseId: assignment.courseId,
      submissionText,
      attachments: attachments || [],
      submittedAt: new Date(),
      isLate
    });

    const savedSubmission = await submission.save();

    res.status(201).json({
      success: true,
      message: "Assignment submitted successfully",
      data: savedSubmission,
    });
  } catch (e) {
    console.log(e);
    res.status(500).json({
      success: false,
      message: "Some error occured!",
    });
  }
};

const getMySubmissions = async (req, res) => {
  try {
    const { studentId } = req.query;

    const submissions = await AssignmentSubmission.find({ studentId })
      .populate({
        path: 'assignmentId',
        select: 'title description dueDate maxPoints',
        populate: {
          path: 'courseId',
          select: 'title'
        }
      })
      .sort({ submittedAt: -1 });

    res.status(200).json({
      success: true,
      data: submissions,
    });
  } catch (e) {
    console.log(e);
    res.status(500).json({
      success: false,
      message: "Some error occured!",
    });
  }
};

const updateSubmission = async (req, res) => {
  try {
    const { id } = req.params; // submission ID
    const { submissionText, attachments } = req.body;

    const submission = await AssignmentSubmission.findById(id);

    if (!submission) {
      return res.status(404).json({
        success: false,
        message: "Submission not found!",
      });
    }

    // Check if assignment still allows updates (before due date or if late submissions allowed)
    const assignment = await Assignment.findById(submission.assignmentId);
    const isAfterDueDate = new Date() > new Date(assignment.dueDate);
    
    if (isAfterDueDate && !assignment.allowLateSubmission) {
      return res.status(403).json({
        success: false,
        message: "Cannot update submission after due date!",
      });
    }

    // Update submission
    const updatedSubmission = await AssignmentSubmission.findByIdAndUpdate(
      id,
      {
        submissionText,
        attachments: attachments || submission.attachments,
        updatedAt: new Date(),
        isLate: isAfterDueDate
      },
      { new: true }
    ).populate({
      path: 'assignmentId',
      select: 'title description dueDate maxPoints',
      populate: {
        path: 'courseId',
        select: 'title'
      }
    });

    res.status(200).json({
      success: true,
      message: "Submission updated successfully",
      data: updatedSubmission,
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
  getAvailableAssignments,
  getAssignmentDetails,
  submitAssignment,
  getMySubmissions,
  updateSubmission,
};