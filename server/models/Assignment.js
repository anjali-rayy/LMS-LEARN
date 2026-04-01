const mongoose = require("mongoose");

const assignmentSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
  },
  description: {
    type: String,
    required: true,
  },
  courseId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Course",
    required: true,
  },
  instructorId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  instructions: {
    type: String,
  },
  attachments: [{
    fileName: String,
    fileUrl: String,
    fileType: String,
    publicId: String,
  }],
  dueDate: {
    type: Date,
    required: true,
  },
  maxPoints: {
    type: Number,
    default: 100,
  },
  submissionType: {
    type: String,
    enum: ['file', 'text', 'both'],
    default: 'both',
  },
  allowLateSubmission: {
    type: Boolean,
    default: true,
  },
  lateSubmissionPenalty: {
    type: Number, // percentage deduction per day
    default: 10,
  },
  isActive: {
    type: Boolean,
    default: true,
  },
}, {
  timestamps: true,
});

module.exports = mongoose.model("Assignment", assignmentSchema);