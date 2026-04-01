// Create this file: src/components/instructor-view/quizzes/add-new-quiz/index.jsx

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select";
import { QuizAssignmentContext } from "@/context/quiz-assignment-context";
import { InstructorContext } from "@/context/instructor-context";
import { AuthContext } from "@/context/auth-context";
import { Plus, X, Save, ArrowLeft, Clock, Award } from "lucide-react";
import { useContext, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

function AddNewQuiz() {
  const navigate = useNavigate();
  const { auth } = useContext(AuthContext);
  const { instructorCoursesList, fetchInstructorCourses } = useContext(InstructorContext);
  const { createQuiz, loading } = useContext(QuizAssignmentContext);

  const [quizData, setQuizData] = useState({
    title: "",
    description: "",
    courseId: "",
    timeLimit: 30,
    totalMarks: 0,
    questions: [],
    isActive: false
  });

  const [currentQuestion, setCurrentQuestion] = useState({
    question: "",
    options: ["", "", "", ""],
    correctAnswerIndex: null, // Changed from correctAnswer to correctAnswerIndex
    points: 1
  });

  const [showAddQuestion, setShowAddQuestion] = useState(false);

  useEffect(() => {
    fetchInstructorCourses();
  }, []);

  const handleInputChange = (field, value) => {
    setQuizData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleQuestionChange = (field, value) => {
    setCurrentQuestion(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleOptionChange = (index, value) => {
    setCurrentQuestion(prev => ({
      ...prev,
      options: prev.options.map((option, i) => i === index ? value : option)
    }));
  };

  const handleCorrectAnswerChange = (selectedIndex) => {
    setCurrentQuestion(prev => ({
      ...prev,
      correctAnswerIndex: parseInt(selectedIndex)
    }));
  };

  const addQuestion = () => {
    // Validation
    if (!currentQuestion.question.trim()) {
      alert("Please enter a question");
      return;
    }

    if (currentQuestion.options.some(option => !option.trim())) {
      alert("Please fill in all options");
      return;
    }

    if (currentQuestion.correctAnswerIndex === null || currentQuestion.correctAnswerIndex === undefined) {
      alert("Please select the correct answer");
      return;
    }

    // Create new question with correct format for backend
    const newQuestion = {
      question: currentQuestion.question.trim(),
      options: currentQuestion.options.map(opt => opt.trim()),
      correctAnswer: currentQuestion.correctAnswerIndex, // This will be 0, 1, 2, or 3
      points: currentQuestion.points,
      id: Date.now() // For frontend tracking only
    };

    console.log("Adding question:", newQuestion); // Debug log

    setQuizData(prev => ({
      ...prev,
      questions: [...prev.questions, newQuestion],
      totalMarks: prev.totalMarks + currentQuestion.points
    }));

    // Reset form
    setCurrentQuestion({
      question: "",
      options: ["", "", "", ""],
      correctAnswerIndex: null,
      points: 1
    });
    setShowAddQuestion(false);
  };

  const removeQuestion = (questionId) => {
    const questionToRemove = quizData.questions.find(q => q.id === questionId);
    setQuizData(prev => ({
      ...prev,
      questions: prev.questions.filter(q => q.id !== questionId),
      totalMarks: prev.totalMarks - questionToRemove.points
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Validation
    if (!quizData.title.trim()) {
      alert("Please enter a quiz title");
      return;
    }

    if (!quizData.courseId) {
      alert("Please select a course");
      return;
    }

    if (quizData.questions.length === 0) {
      alert("Please add at least one question");
      return;
    }

    // Prepare data for backend (remove frontend-only fields)
    const backendQuizData = {
      title: quizData.title.trim(),
      description: quizData.description.trim(),
      courseId: quizData.courseId,
      timeLimit: quizData.timeLimit,
      isActive: quizData.isActive,
      questions: quizData.questions.map(q => ({
        question: q.question,
        options: q.options,
        correctAnswer: q.correctAnswer, // This is the index (0-3)
        points: q.points
      }))
    };

    console.log("Submitting quiz data:", backendQuizData); // Debug log

    try {
      const response = await createQuiz(backendQuizData);
      if (response.success) {
        alert("Quiz created successfully!");
        navigate("/instructor/quizzes");
      } else {
        alert("Failed to create quiz: " + response.message);
      }
    } catch (error) {
      console.error("Error creating quiz:", error);
      alert("Error creating quiz: " + error.message);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <Button
            variant="ghost"
            onClick={() => navigate("/instructor/quizzes")}
            className="text-gray-600 hover:text-gray-800"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Quizzes
          </Button>
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Create New Quiz</h2>
            <p className="text-gray-600">Design an interactive quiz for your students</p>
          </div>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Basic Information */}
        <Card>
          <CardHeader>
            <CardTitle>Quiz Details</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="title">Quiz Title *</Label>
                <Input
                  id="title"
                  value={quizData.title}
                  onChange={(e) => handleInputChange("title", e.target.value)}
                  placeholder="Enter quiz title"
                  required
                />
              </div>
              <div>
                <Label htmlFor="course">Course *</Label>
                <Select
                  value={quizData.courseId}
                  onValueChange={(value) => handleInputChange("courseId", value)}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select a course" />
                  </SelectTrigger>
                  <SelectContent>
                    {instructorCoursesList.map((course) => (
                      <SelectItem key={course._id} value={course._id}>
                        {course.title}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div>
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                value={quizData.description}
                onChange={(e) => handleInputChange("description", e.target.value)}
                placeholder="Enter quiz description"
                rows={3}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <Label htmlFor="timeLimit">Time Limit (minutes)</Label>
                <div className="flex items-center">
                  <Clock className="w-4 h-4 text-gray-400 mr-2" />
                  <Input
                    id="timeLimit"
                    type="number"
                    min="1"
                    value={quizData.timeLimit}
                    onChange={(e) => handleInputChange("timeLimit", parseInt(e.target.value) || 30)}
                  />
                </div>
              </div>
              <div>
                <Label>Total Marks</Label>
                <div className="flex items-center">
                  <Award className="w-4 h-4 text-gray-400 mr-2" />
                  <Input
                    value={quizData.totalMarks}
                    readOnly
                    className="bg-gray-50"
                  />
                </div>
              </div>
              <div>
                <Label>Status</Label>
                <Select
                  value={quizData.isActive.toString()}
                  onValueChange={(value) => handleInputChange("isActive", value === "true")}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="false">Draft</SelectItem>
                    <SelectItem value="true">Active</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Questions Section */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>Questions ({quizData.questions.length})</CardTitle>
              <Button
                type="button"
                onClick={() => setShowAddQuestion(true)}
                className="bg-green-600 hover:bg-green-700"
              >
                <Plus className="w-4 h-4 mr-2" />
                Add Question
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            {/* Existing Questions */}
            {quizData.questions.map((question, index) => (
              <div key={question.id} className="border rounded-lg p-4 mb-4">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <h4 className="font-medium mb-2">
                      {index + 1}. {question.question}
                    </h4>
                    <div className="grid grid-cols-2 gap-2 mb-2">
                      {question.options.map((option, optIndex) => (
                        <div
                          key={optIndex}
                          className={`p-2 rounded text-sm ${
                            optIndex === question.correctAnswer
                              ? "bg-green-100 text-green-800 border border-green-300"
                              : "bg-gray-50"
                          }`}
                        >
                          {String.fromCharCode(65 + optIndex)}. {option}
                          {optIndex === question.correctAnswer && " ✓"}
                        </div>
                      ))}
                    </div>
                    <div className="text-sm text-gray-600">
                      Points: {question.points} | Correct Answer: {String.fromCharCode(65 + question.correctAnswer)}
                    </div>
                  </div>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => removeQuestion(question.id)}
                    className="text-red-600 hover:text-red-800 hover:bg-red-50"
                  >
                    <X className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            ))}

            {/* Add Question Form */}
            {showAddQuestion && (
              <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 space-y-4">
                <div>
                  <Label htmlFor="question">Question *</Label>
                  <Textarea
                    id="question"
                    value={currentQuestion.question}
                    onChange={(e) => handleQuestionChange("question", e.target.value)}
                    placeholder="Enter your question"
                    rows={3}
                  />
                </div>

                <div>
                  <Label>Options *</Label>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                    {currentQuestion.options.map((option, index) => (
                      <div key={index} className="flex items-center space-x-2">
                        <span className="font-medium text-sm w-6">
                          {String.fromCharCode(65 + index)}.
                        </span>
                        <Input
                          value={option}
                          onChange={(e) => handleOptionChange(index, e.target.value)}
                          placeholder={`Option ${String.fromCharCode(65 + index)}`}
                        />
                      </div>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label>Correct Answer *</Label>
                    <Select
                      value={currentQuestion.correctAnswerIndex !== null ? currentQuestion.correctAnswerIndex.toString() : ""}
                      onValueChange={handleCorrectAnswerChange}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select correct answer" />
                      </SelectTrigger>
                      <SelectContent>
                        {currentQuestion.options.map((option, index) => (
                          <SelectItem 
                            key={index} 
                            value={index.toString()}
                            disabled={!option.trim()}
                          >
                            {String.fromCharCode(65 + index)}. {option.trim() || "Empty option"}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label>Points</Label>
                    <Input
                      type="number"
                      min="1"
                      value={currentQuestion.points}
                      onChange={(e) => handleQuestionChange("points", parseInt(e.target.value) || 1)}
                    />
                  </div>
                </div>

                <div className="flex space-x-3">
                  <Button type="button" onClick={addQuestion} className="bg-green-600 hover:bg-green-700">
                    <Plus className="w-4 h-4 mr-2" />
                    Add Question
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => {
                      setShowAddQuestion(false);
                      setCurrentQuestion({
                        question: "",
                        options: ["", "", "", ""],
                        correctAnswerIndex: null,
                        points: 1
                      });
                    }}
                  >
                    Cancel
                  </Button>
                </div>
              </div>
            )}

            {quizData.questions.length === 0 && !showAddQuestion && (
              <div className="text-center py-8 text-gray-500">
                <p>No questions added yet. Click "Add Question" to get started.</p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Submit Button */}
        <div className="flex justify-end space-x-4">
          <Button
            type="button"
            variant="outline"
            onClick={() => navigate("/instructor/quizzes")}
          >
            Cancel
          </Button>
          <Button
            type="submit"
            disabled={loading || quizData.questions.length === 0}
            className="bg-blue-600 hover:bg-blue-700"
          >
            {loading ? (
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
            ) : (
              <Save className="w-4 h-4 mr-2" />
            )}
            {loading ? "Creating..." : "Create Quiz"}
          </Button>
        </div>
      </form>
    </div>
  );
}

export default AddNewQuiz;