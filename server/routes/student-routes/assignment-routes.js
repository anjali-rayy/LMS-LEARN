const express = require("express");
const {
  addNewAssignment,
  getAllAssignments,
  getAssignmentDetailsByID,
  updateAssignmentByID,
  deleteAssignmentByID,
  getAssignmentsByCourse,
} = require("../../controllers/instructor-controller/assignment-controller"); // Fixed: instructor-controller (singular)

const router = express.Router();

router.post("/add", addNewAssignment);
router.get("/get", getAllAssignments);
router.get("/get/details/:id", getAssignmentDetailsByID);
router.get("/course/:courseId", getAssignmentsByCourse);
router.put("/update/:id", updateAssignmentByID);
router.delete("/delete/:id", deleteAssignmentByID);

module.exports = router;