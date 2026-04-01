export const signUpFormControls = [
  {
    name: "userName",
    label: "User Name",
    placeholder: "Enter your user name",
    type: "text",
    componentType: "input",
  },
  {
    name: "userEmail",
    label: "User Email",
    placeholder: "Enter your user email",
    type: "email",
    componentType: "input",
  },
  {
    name: "password",
    label: "Password",
    placeholder: "Enter your password",
    type: "password",
    componentType: "input",
  },
  {
    name: "role",
    label: "Role",
    componentType: "select",
    type: "text",
    placeholder: "Select your role",
    options: [
      { id: "student", label: "Student" },
      { id: "instructor", label: "Instructor" }
    ],
  },
];

export const signInFormControls = [
  {
    name: "userEmail",
    label: "User Email",
    placeholder: "Enter your user email",
    type: "email",
    componentType: "input",
  },
  {
    name: "password",
    label: "Password",
    placeholder: "Enter your password",
    type: "password",
    componentType: "input",
  },
];

export const initialSignInFormData = {
  userEmail: "",
  password: "",
};

export const initialSignUpFormData = {
  userName: "",
  userEmail: "",
  password: "",
  role: "", // Add role field
};

export const languageOptions = [
  { id: "english", label: "English" },
  { id: "spanish", label: "Spanish" },
  { id: "french", label: "French" },
  { id: "german", label: "German" },
  { id: "chinese", label: "Chinese" },
  { id: "japanese", label: "Japanese" },
  { id: "korean", label: "Korean" },
  { id: "portuguese", label: "Portuguese" },
  { id: "arabic", label: "Arabic" },
  { id: "russian", label: "Russian" },
];

export const courseLevelOptions = [
  { id: "beginner", label: "Beginner" },
  { id: "intermediate", label: "Intermediate" },
  { id: "advanced", label: "Advanced" },
];

export const courseCategories = [
  { id: "web-development", label: "Web Development" },
  { id: "backend-development", label: "Backend Development" },
  { id: "data-science", label: "Data Science" },
  { id: "machine-learning", label: "Machine Learning" },
  { id: "artificial-intelligence", label: "Artificial Intelligence" },
  { id: "cloud-computing", label: "Cloud Computing" },
  { id: "cyber-security", label: "Cyber Security" },
  { id: "mobile-development", label: "Mobile Development" },
  { id: "game-development", label: "Game Development" },
  { id: "software-engineering", label: "Software Engineering" },
];

export const courseLandingPageFormControls = [
  {
    name: "title",
    label: "Title",
    componentType: "input",
    type: "text",
    placeholder: "Enter course title",
  },
  {
    name: "category",
    label: "Category",
    componentType: "select",
    type: "text",
    placeholder: "",
    options: courseCategories,
  },
  {
    name: "level",
    label: "Level",
    componentType: "select",
    type: "text",
    placeholder: "",
    options: courseLevelOptions,
  },
  {
    name: "primaryLanguage",
    label: "Primary Language",
    componentType: "select",
    type: "text",
    placeholder: "",
    options: languageOptions,
  },
  {
    name: "subtitle",
    label: "Subtitle",
    componentType: "input",
    type: "text",
    placeholder: "Enter course subtitle",
  },
  {
    name: "description",
    label: "Description",
    componentType: "textarea",
    type: "text",
    placeholder: "Enter course description",
  },
  {
    name: "pricing",
    label: "Pricing",
    componentType: "input",
    type: "number",
    placeholder: "Enter course pricing",
  },
  {
    name: "objectives",
    label: "Objectives",
    componentType: "textarea",
    type: "text",
    placeholder: "Enter course objectives",
  },
  {
    name: "welcomeMessage",
    label: "Welcome Message",
    componentType: "textarea",
    placeholder: "Welcome message for students",
  },
];

export const courseLandingInitialFormData = {
  title: "",
  category: "",
  level: "",
  primaryLanguage: "",
  subtitle: "",
  description: "",
  pricing: "",
  objectives: "",
  welcomeMessage: "",
  image: "",
};

export const courseCurriculumInitialFormData = [
  {
    title: "",
    videoUrl: "",
    freePreview: false,
    public_id: "",
  },
];

export const sortOptions = [
  { id: "price-lowtohigh", label: "Price: Low to High" },
  { id: "price-hightolow", label: "Price: High to Low" },
  { id: "title-atoz", label: "Title: A to Z" },
  { id: "title-ztoa", label: "Title: Z to A" },
];

export const filterOptions = {
  category: courseCategories,
  level: courseLevelOptions,
  primaryLanguage: languageOptions,
};

// Add these configurations to your existing config/index.js file

// ============= QUIZ CONFIGURATIONS =============

export const questionTypes = [
  { id: "multiple-choice", label: "Multiple Choice" },
  { id: "true-false", label: "True/False" },
  { id: "short-answer", label: "Short Answer" },
  { id: "essay", label: "Essay" },
];

export const difficultyLevels = [
  { id: "easy", label: "Easy" },
  { id: "medium", label: "Medium" },
  { id: "hard", label: "Hard" },
];

export const quizFormControls = [
  {
    name: "title",
    label: "Quiz Title",
    componentType: "input",
    type: "text",
    placeholder: "Enter quiz title",
  },
  {
    name: "description",
    label: "Description",
    componentType: "textarea",
    type: "text",
    placeholder: "Enter quiz description",
  },
  {
    name: "courseId",
    label: "Course",
    componentType: "select",
    type: "text",
    placeholder: "Select a course",
    options: [], // Will be populated dynamically
  },
  {
    name: "timeLimit",
    label: "Time Limit (minutes)",
    componentType: "input",
    type: "number",
    placeholder: "Enter time limit in minutes",
  },
  {
    name: "totalMarks",
    label: "Total Marks",
    componentType: "input",
    type: "number",
    placeholder: "Enter total marks",
  },
  {
    name: "passingMarks",
    label: "Passing Marks",
    componentType: "input",
    type: "number",
    placeholder: "Enter passing marks",
  },
  {
    name: "difficulty",
    label: "Difficulty Level",
    componentType: "select",
    type: "text",
    placeholder: "Select difficulty",
    options: difficultyLevels,
  },
  {
    name: "randomizeQuestions",
    label: "Randomize Questions",
    componentType: "switch",
    type: "boolean",
  },
  {
    name: "showResults",
    label: "Show Results Immediately",
    componentType: "switch",
    type: "boolean",
  },
  {
    name: "allowRetake",
    label: "Allow Retake",
    componentType: "switch",
    type: "boolean",
  },
];

export const initialQuizFormData = {
  title: "",
  description: "",
  courseId: "",
  timeLimit: 30,
  totalMarks: 100,
  passingMarks: 60,
  difficulty: "",
  randomizeQuestions: false,
  showResults: true,
  allowRetake: false,
  questions: [],
};

export const initialQuestionFormData = {
  questionText: "",
  questionType: "multiple-choice",
  options: ["", "", "", ""],
  correctAnswer: "",
  marks: 1,
  explanation: "",
};

// ============= ASSIGNMENT CONFIGURATIONS =============

export const assignmentTypes = [
  { id: "written", label: "Written Assignment" },
  { id: "project", label: "Project" },
  { id: "presentation", label: "Presentation" },
  { id: "code", label: "Code Assignment" },
  { id: "research", label: "Research Paper" },
];

export const submissionTypes = [
  { id: "file", label: "File Upload" },
  { id: "text", label: "Text Submission" },
  { id: "link", label: "Link/URL" },
];

export const assignmentFormControls = [
  {
    name: "title",
    label: "Assignment Title",
    componentType: "input",
    type: "text",
    placeholder: "Enter assignment title",
  },
  {
    name: "description",
    label: "Description",
    componentType: "textarea",
    type: "text",
    placeholder: "Enter assignment description",
  },
  {
    name: "courseId",
    label: "Course",
    componentType: "select",
    type: "text",
    placeholder: "Select a course",
    options: [], // Will be populated dynamically
  },
  {
    name: "assignmentType",
    label: "Assignment Type",
    componentType: "select",
    type: "text",
    placeholder: "Select assignment type",
    options: assignmentTypes,
  },
  {
    name: "submissionType",
    label: "Submission Type",
    componentType: "select",
    type: "text",
    placeholder: "Select submission type",
    options: submissionTypes,
  },
  {
    name: "maxMarks",
    label: "Maximum Marks",
    componentType: "input",
    type: "number",
    placeholder: "Enter maximum marks",
  },
  {
    name: "dueDate",
    label: "Due Date",
    componentType: "input",
    type: "datetime-local",
    placeholder: "Select due date",
  },
  {
    name: "instructions",
    label: "Instructions",
    componentType: "textarea",
    type: "text",
    placeholder: "Enter detailed instructions for students",
  },
  {
    name: "attachments",
    label: "Attachments",
    componentType: "file",
    type: "file",
    placeholder: "Upload reference files (optional)",
  },
];

export const initialAssignmentFormData = {
  title: "",
  description: "",
  courseId: "",
  assignmentType: "",
  submissionType: "",
  maxMarks: 100,
  dueDate: "",
  instructions: "",
  attachments: [],
};

// ============= GRADING CONFIGURATIONS =============

export const gradeScale = [
  { min: 90, max: 100, grade: "A+", gpa: 4.0 },
  { min: 85, max: 89, grade: "A", gpa: 3.7 },
  { min: 80, max: 84, grade: "B+", gpa: 3.3 },
  { min: 75, max: 79, grade: "B", gpa: 3.0 },
  { min: 70, max: 74, grade: "C+", gpa: 2.7 },
  { min: 65, max: 69, grade: "C", gpa: 2.3 },
  { min: 60, max: 64, grade: "D+", gpa: 2.0 },
  { min: 50, max: 59, grade: "D", gpa: 1.0 },
  { min: 0, max: 49, grade: "F", gpa: 0.0 },
];

export const feedbackTemplates = [
  "Excellent work! Keep it up.",
  "Good effort, but there's room for improvement.",
  "Please review the materials and try again.",
  "Well done! Your understanding is clear.",
  "Needs more work. Please see me during office hours.",
];