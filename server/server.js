require("dotenv").config();
const express = require("express");
const cors = require("cors"); 
const mongoose = require("mongoose");

// Existing routes
const authRoutes = require("./routes/auth-routes/index");
const mediaRoutes = require("./routes/instructor-routes/media-routes");
const instructorCourseRoutes = require("./routes/instructor-routes/course-routes");
const studentViewCourseRoutes = require("./routes/student-routes/course-routes");
const studentViewOrderRoutes = require("./routes/student-routes/order-routes");
const studentCoursesRoutes = require("./routes/student-routes/student-courses-routes");
const studentCourseProgressRoutes = require("./routes/student-routes/course-progress-routes");

// NEW ROUTES - Quiz, Assignment, and Grading
const instructorQuizRoutes = require("./routes/instructor-routes/quiz-routes");
const instructorAssignmentRoutes = require("./routes/instructor-routes/assignment-routes");
const instructorGradingRoutes = require("./routes/instructor-routes/grading-routes");
const studentQuizRoutes = require("./routes/student-routes/quiz-routes");
const studentAssignmentRoutes = require("./routes/student-routes/assignment-routes");
const studentGradesRoutes = require("./routes/student-routes/grades-routes");

const app = express();
const PORT = process.env.PORT || 5000;
const MONGO_URI = process.env.MONGO_URI;

app.use(
  cors({
    origin: process.env.CLIENT_URL,
    methods: ["GET", "POST", "DELETE", "PUT"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);

app.use(express.json());

// Database connection
mongoose
  .connect(MONGO_URI)
  .then(() => console.log("mongodb is connected"))
  .catch((e) => console.log(e));

// Routes configuration
app.use("/auth", authRoutes);
app.use("/media", mediaRoutes);

// Existing course routes
app.use("/instructor/course", instructorCourseRoutes);
app.use("/student/course", studentViewCourseRoutes);
app.use("/student/order", studentViewOrderRoutes);
app.use("/student/courses-bought", studentCoursesRoutes);
app.use("/student/course-progress", studentCourseProgressRoutes);

// NEW QUIZ ROUTES
app.use("/instructor/quiz", instructorQuizRoutes);
app.use("/student/quiz", studentQuizRoutes);

// NEW ASSIGNMENT ROUTES
app.use("/instructor/assignment", instructorAssignmentRoutes);
app.use("/student/assignment", studentAssignmentRoutes);

// NEW GRADING ROUTES
app.use("/instructor/grading", instructorGradingRoutes);
app.use("/student/grades", studentGradesRoutes);

app.use((err, req, res, next) => {
  console.log(err.stack);
  res.status(500).json({
    success: false,
    message: "Something went wrong",
  });
});

app.listen(PORT, () => {
  console.log(`Server is now running on port ${PORT}`);
});
