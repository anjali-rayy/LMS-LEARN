// Create this file: /src/context/quiz-assignment-context/index.jsx

import { createContext, useState, useContext } from "react";
import { AuthContext } from "../auth-context";

export const QuizAssignmentContext = createContext(null);

export default function QuizAssignmentProvider({ children }) {
  const { auth } = useContext(AuthContext);
  
  // Instructor data
  const [instructorQuizList, setInstructorQuizList] = useState([]);
  const [instructorAssignmentList, setInstructorAssignmentList] = useState([]);
  
  // Student data
  const [studentQuizzes, setStudentQuizzes] = useState([]);
  const [studentAssignments, setStudentAssignments] = useState([]);
  
  // Loading states
  const [loading, setLoading] = useState(false);

  // Mock data for demonstration - Replace with actual API calls
  const mockStudentQuizzes = [
    {
      _id: "quiz1",
      title: "JavaScript Fundamentals Quiz",
      description: "Test your knowledge of JavaScript basics including variables, functions, and data types.",
      instructorName: "John Doe",
      timeLimit: 30,
      questions: [
        { id: 1, question: "What is a variable?", type: "multiple-choice" },
        { id: 2, question: "What is a function?", type: "multiple-choice" },
        { id: 3, question: "What are data types?", type: "multiple-choice" }
      ],
      dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days from now
      status: "available",
      score: null
    },
    {
      _id: "quiz2",
      title: "React Basics Assessment",
      description: "Evaluate your understanding of React components, state, and props.",
      instructorName: "Jane Smith",
      timeLimit: 45,
      questions: [
        { id: 1, question: "What is JSX?", type: "multiple-choice" },
        { id: 2, question: "What are components?", type: "multiple-choice" }
      ],
      dueDate: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000), // 2 days ago
      status: "completed",
      score: 85
    },
    {
      _id: "quiz3",
      title: "CSS Styling Quiz",
      description: "Test your CSS knowledge including selectors, flexbox, and responsive design.",
      instructorName: "Mike Johnson",
      timeLimit: 25,
      questions: [
        { id: 1, question: "What is flexbox?", type: "multiple-choice" },
        { id: 2, question: "What are media queries?", type: "multiple-choice" }
      ],
      dueDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000), // 3 days from now
      status: "pending",
      score: null
    }
  ];

  const mockStudentAssignments = [
    {
      _id: "assignment1",
      title: "Build a Todo App",
      description: "Create a fully functional todo application using React. Include add, delete, and mark as complete functionality.",
      instructorName: "John Doe",
      dueDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000), // 14 days from now
      maxPoints: 100,
      status: "available",
      attachments: ["todo-app-requirements.pdf", "starter-code.zip"],
      score: null,
      feedback: null
    },
    {
      _id: "assignment2",
      title: "Responsive Website Design",
      description: "Design and develop a responsive website for a fictional company using HTML, CSS, and JavaScript.",
      instructorName: "Jane Smith",
      dueDate: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000), // 5 days ago
      maxPoints: 150,
      status: "graded",
      attachments: ["design-requirements.pdf"],
      score: 135,
      feedback: "Excellent work! Great attention to responsive design principles.",
      submittedAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)
    },
    {
      _id: "assignment3",
      title: "Database Design Project",
      description: "Design a database schema for an e-commerce application including all necessary tables and relationships.",
      instructorName: "Mike Johnson",
      dueDate: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000), // 10 days from now
      maxPoints: 120,
      status: "submitted",
      attachments: ["database-schema-template.pdf"],
      score: null,
      feedback: null,
      submittedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000) // 1 day ago
    },
    {
      _id: "assignment4",
      title: "API Integration Task",
      description: "Integrate a third-party API into a React application and display the data in a user-friendly format.",
      instructorName: "Sarah Wilson",
      dueDate: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000), // 2 days ago (overdue)
      maxPoints: 80,
      status: "overdue",
      attachments: ["api-documentation.pdf"],
      score: null,
      feedback: null
    }
  ];

  // Fetch student quizzes
  const fetchStudentQuizzes = async () => {
    try {
      setLoading(true);
      // TODO: Replace with actual API call
      // const response = await fetchStudentQuizzesService(auth?.user?._id);
      // if (response?.success) {
      //   setStudentQuizzes(response.data);
      // }
      
      // For now, use mock data
      setTimeout(() => {
        setStudentQuizzes(mockStudentQuizzes);
        setLoading(false);
      }, 1000);
    } catch (error) {
      console.error("Error fetching student quizzes:", error);
      setLoading(false);
    }
  };

  // Fetch student assignments
  const fetchStudentAssignments = async () => {
    try {
      setLoading(true);
      // TODO: Replace with actual API call
      // const response = await fetchStudentAssignmentsService(auth?.user?._id);
      // if (response?.success) {
      //   setStudentAssignments(response.data);
      // }
      
      // For now, use mock data
      setTimeout(() => {
        setStudentAssignments(mockStudentAssignments);
        setLoading(false);
      }, 1000);
    } catch (error) {
      console.error("Error fetching student assignments:", error);
      setLoading(false);
    }
  };

  // Fetch instructor quizzes
  const fetchInstructorQuizzes = async () => {
    try {
      setLoading(true);
      // TODO: Replace with actual API call
      // const response = await fetchInstructorQuizzesService(auth?.user?._id);
      // if (response?.success) {
      //   setInstructorQuizList(response.data);
      // }
      
      // Mock data for instructor
      const mockInstructorQuizzes = [
        { _id: "iq1", title: "Sample Quiz 1", questions: [] },
        { _id: "iq2", title: "Sample Quiz 2", questions: [] }
      ];
      
      setTimeout(() => {
        setInstructorQuizList(mockInstructorQuizzes);
        setLoading(false);
      }, 500);
    } catch (error) {
      console.error("Error fetching instructor quizzes:", error);
      setLoading(false);
    }
  };

  // Fetch instructor assignments
  const fetchInstructorAssignments = async () => {
    try {
      setLoading(true);
      // TODO: Replace with actual API call
      // const response = await fetchInstructorAssignmentsService(auth?.user?._id);
      // if (response?.success) {
      //   setInstructorAssignmentList(response.data);
      // }
      
      // Mock data for instructor
      const mockInstructorAssignments = [
        { _id: "ia1", title: "Sample Assignment 1" },
        { _id: "ia2", title: "Sample Assignment 2" }
      ];
      
      setTimeout(() => {
        setInstructorAssignmentList(mockInstructorAssignments);
        setLoading(false);
      }, 500);
    } catch (error) {
      console.error("Error fetching instructor assignments:", error);
      setLoading(false);
    }
  };

  return (
    <QuizAssignmentContext.Provider
      value={{
        // Instructor data
        instructorQuizList,
        setInstructorQuizList,
        instructorAssignmentList,
        setInstructorAssignmentList,
        fetchInstructorQuizzes,
        fetchInstructorAssignments,
        
        // Student data
        studentQuizzes,
        setStudentQuizzes,
        studentAssignments,
        setStudentAssignments,
        fetchStudentQuizzes,
        fetchStudentAssignments,
        
        // Loading state
        loading,
        setLoading
      }}
    >
      {children}
    </QuizAssignmentContext.Provider>
  );
}