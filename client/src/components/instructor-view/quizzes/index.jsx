// Update your src/components/instructor-view/quizzes/index.jsx file

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { QuizAssignmentContext } from "@/context/quiz-assignment-context";
import { AuthContext } from "@/context/auth-context";
import {
  Edit,
  Trash2,
  Plus,
  Clock,
  Users,
  Award,
  FileText,
  AlertTriangle,
  Eye,
} from "lucide-react";
import { useContext, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom"; // Add this import

function InstructorQuizzes() {
  const navigate = useNavigate(); // Add this line
  const {
    instructorQuizList,
    fetchInstructorQuizzes,
    deleteQuiz,
    loading,
  } = useContext(QuizAssignmentContext);
  const { auth } = useContext(AuthContext);

  const [deleteLoading, setDeleteLoading] = useState(null);

  useEffect(() => {
    fetchInstructorQuizzes();
  }, []);

  // Add this function to handle navigation to create quiz
  const handleCreateQuiz = () => {
    navigate("/instructor/quizzes/add");
  };

  const handleDeleteQuiz = async (quizId, quizTitle) => {
    if (!confirm(`Are you sure you want to delete the quiz "${quizTitle}"? This action cannot be undone.`)) {
      return;
    }

    try {
      setDeleteLoading(quizId);
      const response = await deleteQuiz(quizId);
      if (response.success) {
        alert("Quiz deleted successfully!");
      } else {
        alert("Failed to delete quiz. Please try again.");
      }
    } catch (error) {
      console.error("Delete quiz error:", error);
      alert("Error deleting quiz. Please try again.");
    } finally {
      setDeleteLoading(null);
    }
  };

  const getQuizStats = () => {
    const totalQuizzes = instructorQuizList.length;
    const totalSubmissions = instructorQuizList.reduce(
      (acc, quiz) => acc + (quiz.submissions?.length || 0), 
      0
    );
    const averageScore = instructorQuizList.length > 0 
      ? instructorQuizList.reduce((acc, quiz) => {
          const quizAvg = quiz.submissions?.length > 0 
            ? quiz.submissions.reduce((sum, sub) => sum + (sub.score || 0), 0) / quiz.submissions.length
            : 0;
          return acc + quizAvg;
        }, 0) / instructorQuizList.length
      : 0;

    return {
      totalQuizzes,
      totalSubmissions,
      averageScore: Math.round(averageScore)
    };
  };

  const stats = getQuizStats();

  if (loading) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        <span className="ml-3 text-gray-600">Loading quizzes...</span>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header Section */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Quiz Management</h2>
          <p className="text-gray-600">Create and manage quizzes for your courses</p>
        </div>
        <Button 
          className="bg-blue-600 hover:bg-blue-700"
          onClick={handleCreateQuiz} // Updated this line
        >
          <Plus className="w-4 h-4 mr-2" />
          Create Quiz
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Quizzes</CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">{stats.totalQuizzes}</div>
            <p className="text-xs text-muted-foreground">
              Active quiz assessments
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Submissions</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{stats.totalSubmissions}</div>
            <p className="text-xs text-muted-foreground">
              Student attempts
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Average Score</CardTitle>
            <Award className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-purple-600">{stats.averageScore}%</div>
            <p className="text-xs text-muted-foreground">
              Across all quizzes
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Quizzes List */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <FileText className="w-5 h-5 mr-2" />
            Your Quizzes
          </CardTitle>
        </CardHeader>
        <CardContent>
          {instructorQuizList && instructorQuizList.length > 0 ? (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Quiz Title</TableHead>
                    <TableHead>Course</TableHead>
                    <TableHead className="text-center">Questions</TableHead>
                    <TableHead className="text-center">Time Limit</TableHead>
                    <TableHead className="text-center">Total Marks</TableHead>
                    <TableHead className="text-center">Submissions</TableHead>
                    <TableHead className="text-center">Status</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {instructorQuizList.map((quiz) => (
                    <TableRow key={quiz._id} className="hover:bg-gray-50">
                      <TableCell>
                        <div className="font-medium">{quiz.title}</div>
                        <div className="text-sm text-gray-500 max-w-xs truncate">
                          {quiz.description}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="text-sm font-medium">{quiz.courseTitle}</div>
                        <div className="text-xs text-gray-500">{quiz.courseCategory}</div>
                      </TableCell>
                      <TableCell className="text-center">
                        <span className="inline-flex items-center px-2 py-1 rounded-full text-xs bg-blue-100 text-blue-800">
                          {quiz.questions?.length || 0}
                        </span>
                      </TableCell>
                      <TableCell className="text-center">
                        <div className="flex items-center justify-center">
                          <Clock className="w-4 h-4 mr-1 text-gray-400" />
                          <span className="text-sm">{quiz.timeLimit}m</span>
                        </div>
                      </TableCell>
                      <TableCell className="text-center font-medium">
                        {quiz.totalMarks}
                      </TableCell>
                      <TableCell className="text-center">
                        <span className="inline-flex items-center px-2 py-1 rounded-full text-xs bg-green-100 text-green-800">
                          {quiz.submissions?.length || 0}
                        </span>
                      </TableCell>
                      <TableCell className="text-center">
                        <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs ${
                          quiz.isActive 
                            ? 'bg-green-100 text-green-800' 
                            : 'bg-gray-100 text-gray-800'
                        }`}>
                          {quiz.isActive ? 'Active' : 'Draft'}
                        </span>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end space-x-2">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => {/* Navigate to view quiz details/results */}}
                            className="text-gray-600 hover:text-gray-800 hover:bg-gray-50"
                            title="View Quiz Details"
                          >
                            <Eye className="w-4 h-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => {/* Navigate to edit quiz */}}
                            className="text-blue-600 hover:text-blue-800 hover:bg-blue-50"
                            title="Edit Quiz"
                          >
                            <Edit className="w-4 h-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleDeleteQuiz(quiz._id, quiz.title)}
                            disabled={deleteLoading === quiz._id}
                            className="text-red-600 hover:text-red-800 hover:bg-red-50"
                            title="Delete Quiz"
                          >
                            {deleteLoading === quiz._id ? (
                              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-red-600"></div>
                            ) : (
                              <Trash2 className="w-4 h-4" />
                            )}
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          ) : (
            <div className="text-center py-12">
              <div className="text-gray-400 mb-4">
                <FileText className="w-16 h-16 mx-auto mb-2" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">No Quizzes Created</h3>
              <p className="text-gray-600 mb-6">Get started by creating your first quiz for students</p>
              <Button 
                className="bg-blue-600 hover:bg-blue-700"
                onClick={handleCreateQuiz} // Updated this line
              >
                <Plus className="w-4 h-4 mr-2" />
                Create Your First Quiz
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Quick Tips */}
      <Card className="bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200">
        <CardHeader>
          <CardTitle className="flex items-center text-blue-900">
            <AlertTriangle className="w-5 h-5 mr-2" />
            Quiz Management Tips
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-blue-800">
            <div className="flex items-start">
              <div className="w-2 h-2 bg-blue-400 rounded-full mt-2 mr-3 flex-shrink-0"></div>
              <div>
                <strong>Question Types:</strong> Use multiple choice for quick assessment, essays for detailed evaluation
              </div>
            </div>
            <div className="flex items-start">
              <div className="w-2 h-2 bg-blue-400 rounded-full mt-2 mr-3 flex-shrink-0"></div>
              <div>
                <strong>Time Management:</strong> Set appropriate time limits based on question complexity
              </div>
            </div>
            <div className="flex items-start">
              <div className="w-2 h-2 bg-blue-400 rounded-full mt-2 mr-3 flex-shrink-0"></div>
              <div>
                <strong>Randomization:</strong> Enable question randomization to prevent cheating
              </div>
            </div>
            <div className="flex items-start">
              <div className="w-2 h-2 bg-blue-400 rounded-full mt-2 mr-3 flex-shrink-0"></div>
              <div>
                <strong>Feedback:</strong> Provide explanations for correct answers to enhance learning
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

export default InstructorQuizzes;