import React, { useState, useEffect, useContext } from 'react';
import { 
  Clock, 
  FileText, 
  Calendar, 
  User, 
  PlayCircle,
  CheckCircle2,
  AlertCircle,
  Trophy,
  Target,
  BookOpen
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { AuthContext } from '@/context/auth-context';
import { QuizAssignmentContext } from '@/context/quiz-assignment-context';
import { useNavigate } from 'react-router-dom';

function StudentQuizzesPage() {
  const { auth } = useContext(AuthContext);
  const { studentQuizzes, fetchStudentQuizzes, loading } = useContext(QuizAssignmentContext);
  const [filter, setFilter] = useState('all'); // all, available, completed, pending
  const navigate = useNavigate();

  const studentName = auth?.user?.userName || auth?.user?.userEmail || "Student";
  const firstName = studentName.includes('@') 
    ? studentName.split('@')[0] 
    : studentName.split(' ')[0];

  useEffect(() => {
    fetchStudentQuizzes();
  }, []);

  // Filter quizzes based on selected filter
  const filteredQuizzes = studentQuizzes?.filter(quiz => {
    if (filter === 'all') return true;
    if (filter === 'available') return quiz.status === 'available';
    if (filter === 'completed') return quiz.status === 'completed';
    if (filter === 'pending') return quiz.status === 'pending';
    return true;
  }) || [];

  // Get quiz statistics
  const getQuizStats = () => {
    const total = studentQuizzes?.length || 0;
    const completed = studentQuizzes?.filter(q => q.status === 'completed').length || 0;
    const available = studentQuizzes?.filter(q => q.status === 'available').length || 0;
    const pending = studentQuizzes?.filter(q => q.status === 'pending').length || 0;
    
    return { total, completed, available, pending };
  };

  const stats = getQuizStats();

  const handleStartQuiz = (quizId) => {
    navigate(`/quiz/${quizId}`);
  };

  const handleViewResults = (quizId) => {
    navigate(`/quiz/${quizId}/results`);
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'completed':
        return <Badge className="bg-green-100 text-green-800 hover:bg-green-100"><CheckCircle2 className="w-3 h-3 mr-1" /> Completed</Badge>;
      case 'available':
        return <Badge className="bg-blue-100 text-blue-800 hover:bg-blue-100"><PlayCircle className="w-3 h-3 mr-1" /> Available</Badge>;
      case 'pending':
        return <Badge className="bg-yellow-100 text-yellow-800 hover:bg-yellow-100"><Clock className="w-3 h-3 mr-1" /> Pending</Badge>;
      default:
        return <Badge variant="outline">Unknown</Badge>;
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 p-4 lg:p-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
            <p className="text-gray-600">Loading your quizzes...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-4 lg:p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header Section */}
        <div className="mb-8">
          <div className="bg-white rounded-lg shadow-sm p-6 border border-gray-200">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-3">
                  <FileText className="w-8 h-8 text-blue-600" />
                  My Quizzes
                </h1>
                <p className="text-gray-600 mt-2">
                  Test your knowledge, {firstName}! Complete quizzes to track your learning progress.
                </p>
              </div>
              <div className="hidden md:block">
                <div className="text-right">
                  <p className="text-sm text-gray-500">Total Progress</p>
                  <div className="flex items-center justify-end">
                    <Trophy className="w-4 h-4 text-yellow-500 mr-1" />
                    <span className="font-bold text-lg">{stats.completed}/{stats.total}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Quick Stats */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="bg-blue-50 rounded-lg p-4 text-center border border-blue-100">
                <Target className="w-6 h-6 text-blue-600 mx-auto mb-2" />
                <div className="font-bold text-2xl text-blue-600">{stats.total}</div>
                <div className="text-sm text-blue-800">Total Quizzes</div>
              </div>
              <div className="bg-green-50 rounded-lg p-4 text-center border border-green-100">
                <CheckCircle2 className="w-6 h-6 text-green-600 mx-auto mb-2" />
                <div className="font-bold text-2xl text-green-600">{stats.completed}</div>
                <div className="text-sm text-green-800">Completed</div>
              </div>
              <div className="bg-indigo-50 rounded-lg p-4 text-center border border-indigo-100">
                <PlayCircle className="w-6 h-6 text-indigo-600 mx-auto mb-2" />
                <div className="font-bold text-2xl text-indigo-600">{stats.available}</div>
                <div className="text-sm text-indigo-800">Available</div>
              </div>
              <div className="bg-yellow-50 rounded-lg p-4 text-center border border-yellow-100">
                <Clock className="w-6 h-6 text-yellow-600 mx-auto mb-2" />
                <div className="font-bold text-2xl text-yellow-600">{stats.pending}</div>
                <div className="text-sm text-yellow-800">Pending</div>
              </div>
            </div>
          </div>
        </div>

        {/* Filter Tabs */}
        <div className="mb-6">
          <div className="bg-white rounded-lg shadow-sm p-4 border border-gray-200">
            <div className="flex flex-wrap gap-2">
              {[
                { key: 'all', label: 'All Quizzes', count: stats.total },
                { key: 'available', label: 'Available', count: stats.available },
                { key: 'completed', label: 'Completed', count: stats.completed },
                { key: 'pending', label: 'Pending', count: stats.pending }
              ].map(tab => (
                <Button
                  key={tab.key}
                  variant={filter === tab.key ? "default" : "outline"}
                  onClick={() => setFilter(tab.key)}
                  className="text-sm"
                >
                  {tab.label}
                  {tab.count > 0 && (
                    <span className={`ml-2 px-2 py-1 text-xs rounded-full ${
                      filter === tab.key 
                        ? 'bg-white text-blue-600' 
                        : 'bg-gray-100 text-gray-600'
                    }`}>
                      {tab.count}
                    </span>
                  )}
                </Button>
              ))}
            </div>
          </div>
        </div>

        {/* Quizzes Grid */}
        {filteredQuizzes.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredQuizzes.map((quiz) => (
              <Card key={quiz._id} className="hover:shadow-lg transition-shadow duration-300 border border-gray-200">
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <CardTitle className="text-lg font-semibold text-gray-900 line-clamp-2">
                      {quiz.title}
                    </CardTitle>
                    {getStatusBadge(quiz.status)}
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <p className="text-gray-600 text-sm line-clamp-3">
                      {quiz.description || "No description available."}
                    </p>

                    {/* Quiz Info */}
                    <div className="space-y-2 text-sm">
                      <div className="flex items-center text-gray-500">
                        <Clock className="w-4 h-4 mr-2" />
                        <span>Duration: {quiz.timeLimit || '30'} minutes</span>
                      </div>
                      <div className="flex items-center text-gray-500">
                        <FileText className="w-4 h-4 mr-2" />
                        <span>Questions: {quiz.questions?.length || 0}</span>
                      </div>
                      <div className="flex items-center text-gray-500">
                        <User className="w-4 h-4 mr-2" />
                        <span>By: {quiz.instructorName || 'Instructor'}</span>
                      </div>
                      {quiz.dueDate && (
                        <div className="flex items-center text-gray-500">
                          <Calendar className="w-4 h-4 mr-2" />
                          <span>Due: {new Date(quiz.dueDate).toLocaleDateString()}</span>
                        </div>
                      )}
                    </div>

                    {/* Score Display for Completed Quizzes */}
                    {quiz.status === 'completed' && quiz.score !== undefined && (
                      <div className="bg-gray-50 rounded-lg p-3 border">
                        <div className="flex items-center justify-between">
                          <span className="text-sm font-medium">Your Score:</span>
                          <div className="flex items-center">
                            <Trophy className="w-4 h-4 text-yellow-500 mr-1" />
                            <span className="font-bold text-lg">{quiz.score}%</span>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Action Buttons */}
                    <div className="pt-2">
                      {quiz.status === 'available' && (
                        <Button 
                          onClick={() => handleStartQuiz(quiz._id)}
                          className="w-full bg-blue-600 hover:bg-blue-700"
                        >
                          <PlayCircle className="w-4 h-4 mr-2" />
                          Start Quiz
                        </Button>
                      )}
                      {quiz.status === 'completed' && (
                        <Button 
                          onClick={() => handleViewResults(quiz._id)}
                          variant="outline"
                          className="w-full"
                        >
                          <CheckCircle2 className="w-4 h-4 mr-2" />
                          View Results
                        </Button>
                      )}
                      {quiz.status === 'pending' && (
                        <Button 
                          disabled
                          variant="outline"
                          className="w-full"
                        >
                          <AlertCircle className="w-4 h-4 mr-2" />
                          Review Pending
                        </Button>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <div className="text-center py-12 bg-white rounded-lg shadow-sm border border-gray-200">
            <div className="text-gray-400 mb-4">
              <BookOpen className="w-16 h-16 mx-auto mb-2" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              {filter === 'all' ? 'No Quizzes Found' : `No ${filter.charAt(0).toUpperCase() + filter.slice(1)} Quizzes`}
            </h3>
            <p className="text-gray-600 mb-4">
              {filter === 'all' 
                ? "There are no quizzes available at the moment. Check back later!"
                : `You don't have any ${filter} quizzes right now.`
              }
            </p>
            {filter !== 'all' && (
              <Button 
                variant="outline" 
                onClick={() => setFilter('all')}
              >
                View All Quizzes
              </Button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default StudentQuizzesPage;