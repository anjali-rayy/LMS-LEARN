import React, { useState, useEffect, useContext } from 'react';
import { 
  Clock, 
  ClipboardList, 
  Calendar, 
  User, 
  FileText,
  CheckCircle2,
  AlertCircle,
  Upload,
  Download,
  BookOpen,
  Target
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { AuthContext } from '@/context/auth-context';
import { QuizAssignmentContext } from '@/context/quiz-assignment-context';
import { useNavigate } from 'react-router-dom';

function StudentAssignmentsPage() {
  const { auth } = useContext(AuthContext);
  const { studentAssignments, fetchStudentAssignments, loading } = useContext(QuizAssignmentContext);
  const [filter, setFilter] = useState('all'); // all, available, submitted, graded, overdue
  const navigate = useNavigate();

  const studentName = auth?.user?.userName || auth?.user?.userEmail || "Student";
  const firstName = studentName.includes('@') 
    ? studentName.split('@')[0] 
    : studentName.split(' ')[0];

  useEffect(() => {
    fetchStudentAssignments();
  }, []);

  // Filter assignments based on selected filter
  const filteredAssignments = studentAssignments?.filter(assignment => {
    if (filter === 'all') return true;
    if (filter === 'available') return assignment.status === 'available';
    if (filter === 'submitted') return assignment.status === 'submitted';
    if (filter === 'graded') return assignment.status === 'graded';
    if (filter === 'overdue') return assignment.status === 'overdue';
    return true;
  }) || [];

  // Get assignment statistics
  const getAssignmentStats = () => {
    const total = studentAssignments?.length || 0;
    const submitted = studentAssignments?.filter(a => a.status === 'submitted').length || 0;
    const graded = studentAssignments?.filter(a => a.status === 'graded').length || 0;
    const available = studentAssignments?.filter(a => a.status === 'available').length || 0;
    const overdue = studentAssignments?.filter(a => a.status === 'overdue').length || 0;
    
    return { total, submitted, graded, available, overdue };
  };

  const stats = getAssignmentStats();

  const handleStartAssignment = (assignmentId) => {
    navigate(`/assignment/${assignmentId}`);
  };

  const handleViewSubmission = (assignmentId) => {
    navigate(`/assignment/${assignmentId}/submission`);
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'graded':
        return <Badge className="bg-green-100 text-green-800 hover:bg-green-100"><CheckCircle2 className="w-3 h-3 mr-1" /> Graded</Badge>;
      case 'submitted':
        return <Badge className="bg-blue-100 text-blue-800 hover:bg-blue-100"><Upload className="w-3 h-3 mr-1" /> Submitted</Badge>;
      case 'available':
        return <Badge className="bg-indigo-100 text-indigo-800 hover:bg-indigo-100"><FileText className="w-3 h-3 mr-1" /> Available</Badge>;
      case 'overdue':
        return <Badge className="bg-red-100 text-red-800 hover:bg-red-100"><AlertCircle className="w-3 h-3 mr-1" /> Overdue</Badge>;
      default:
        return <Badge variant="outline">Unknown</Badge>;
    }
  };

  const isOverdue = (dueDate) => {
    return new Date(dueDate) < new Date();
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 p-4 lg:p-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
            <p className="text-gray-600">Loading your assignments...</p>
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
                  <ClipboardList className="w-8 h-8 text-blue-600" />
                  My Assignments
                </h1>
                <p className="text-gray-600 mt-2">
                  Complete your assignments, {firstName}! Submit your work and track your progress.
                </p>
              </div>
              <div className="hidden md:block">
                <div className="text-right">
                  <p className="text-sm text-gray-500">Completion Rate</p>
                  <div className="flex items-center justify-end">
                    <Target className="w-4 h-4 text-green-500 mr-1" />
                    <span className="font-bold text-lg">{stats.graded + stats.submitted}/{stats.total}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Quick Stats */}
            <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
              <div className="bg-blue-50 rounded-lg p-4 text-center border border-blue-100">
                <Target className="w-6 h-6 text-blue-600 mx-auto mb-2" />
                <div className="font-bold text-2xl text-blue-600">{stats.total}</div>
                <div className="text-sm text-blue-800">Total</div>
              </div>
              <div className="bg-indigo-50 rounded-lg p-4 text-center border border-indigo-100">
                <FileText className="w-6 h-6 text-indigo-600 mx-auto mb-2" />
                <div className="font-bold text-2xl text-indigo-600">{stats.available}</div>
                <div className="text-sm text-indigo-800">Available</div>
              </div>
              <div className="bg-blue-50 rounded-lg p-4 text-center border border-blue-100">
                <Upload className="w-6 h-6 text-blue-600 mx-auto mb-2" />
                <div className="font-bold text-2xl text-blue-600">{stats.submitted}</div>
                <div className="text-sm text-blue-800">Submitted</div>
              </div>
              <div className="bg-green-50 rounded-lg p-4 text-center border border-green-100">
                <CheckCircle2 className="w-6 h-6 text-green-600 mx-auto mb-2" />
                <div className="font-bold text-2xl text-green-600">{stats.graded}</div>
                <div className="text-sm text-green-800">Graded</div>
              </div>
              <div className="bg-red-50 rounded-lg p-4 text-center border border-red-100">
                <AlertCircle className="w-6 h-6 text-red-600 mx-auto mb-2" />
                <div className="font-bold text-2xl text-red-600">{stats.overdue}</div>
                <div className="text-sm text-red-800">Overdue</div>
              </div>
            </div>
          </div>
        </div>

        {/* Filter Tabs */}
        <div className="mb-6">
          <div className="bg-white rounded-lg shadow-sm p-4 border border-gray-200">
            <div className="flex flex-wrap gap-2">
              {[
                { key: 'all', label: 'All Assignments', count: stats.total },
                { key: 'available', label: 'Available', count: stats.available },
                { key: 'submitted', label: 'Submitted', count: stats.submitted },
                { key: 'graded', label: 'Graded', count: stats.graded },
                { key: 'overdue', label: 'Overdue', count: stats.overdue }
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

        {/* Assignments Grid */}
        {filteredAssignments.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredAssignments.map((assignment) => (
              <Card key={assignment._id} className="hover:shadow-lg transition-shadow duration-300 border border-gray-200">
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <CardTitle className="text-lg font-semibold text-gray-900 line-clamp-2">
                      {assignment.title}
                    </CardTitle>
                    {getStatusBadge(assignment.status)}
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <p className="text-gray-600 text-sm line-clamp-3">
                      {assignment.description || "No description available."}
                    </p>

                    {/* Assignment Info */}
                    <div className="space-y-2 text-sm">
                      <div className="flex items-center text-gray-500">
                        <User className="w-4 h-4 mr-2" />
                        <span>By: {assignment.instructorName || 'Instructor'}</span>
                      </div>
                      {assignment.dueDate && (
                        <div className={`flex items-center ${
                          isOverdue(assignment.dueDate) && assignment.status === 'available' 
                            ? 'text-red-500' 
                            : 'text-gray-500'
                        }`}>
                          <Calendar className="w-4 h-4 mr-2" />
                          <span>Due: {new Date(assignment.dueDate).toLocaleDateString()}</span>
                          {isOverdue(assignment.dueDate) && assignment.status === 'available' && (
                            <span className="ml-2 text-xs text-red-600 font-medium">(Overdue)</span>
                          )}
                        </div>
                      )}
                      {assignment.maxPoints && (
                        <div className="flex items-center text-gray-500">
                          <Target className="w-4 h-4 mr-2" />
                          <span>Max Points: {assignment.maxPoints}</span>
                        </div>
                      )}
                    </div>

                    {/* Score Display for Graded Assignments */}
                    {assignment.status === 'graded' && assignment.score !== undefined && (
                      <div className="bg-gray-50 rounded-lg p-3 border">
                        <div className="flex items-center justify-between">
                          <span className="text-sm font-medium">Your Score:</span>
                          <div className="flex items-center">
                            <div className={`font-bold text-lg ${
                              assignment.score >= 80 ? 'text-green-600' :
                              assignment.score >= 60 ? 'text-yellow-600' : 'text-red-600'
                            }`}>
                              {assignment.score}/{assignment.maxPoints || 100}
                            </div>
                          </div>
                        </div>
                        {assignment.feedback && (
                          <div className="mt-2 pt-2 border-t border-gray-200">
                            <p className="text-xs text-gray-600">
                              <strong>Feedback:</strong> {assignment.feedback}
                            </p>
                          </div>
                        )}
                      </div>
                    )}

                    {/* Submission Status for Submitted Assignments */}
                    {assignment.status === 'submitted' && (
                      <div className="bg-blue-50 rounded-lg p-3 border border-blue-200">
                        <div className="flex items-center text-blue-800">
                          <Upload className="w-4 h-4 mr-2" />
                          <span className="text-sm font-medium">
                            Submitted on {new Date(assignment.submittedAt || Date.now()).toLocaleDateString()}
                          </span>
                        </div>
                      </div>
                    )}

                    {/* Action Buttons */}
                    <div className="pt-2 space-y-2">
                      {assignment.status === 'available' && (
                        <Button 
                          onClick={() => handleStartAssignment(assignment._id)}
                          className={`w-full ${
                            isOverdue(assignment.dueDate) 
                              ? 'bg-red-600 hover:bg-red-700' 
                              : 'bg-blue-600 hover:bg-blue-700'
                          }`}
                        >
                          <FileText className="w-4 h-4 mr-2" />
                          {isOverdue(assignment.dueDate) ? 'Submit (Overdue)' : 'Start Assignment'}
                        </Button>
                      )}
                      {(assignment.status === 'submitted' || assignment.status === 'graded') && (
                        <Button 
                          onClick={() => handleViewSubmission(assignment._id)}
                          variant="outline"
                          className="w-full"
                        >
                          <CheckCircle2 className="w-4 h-4 mr-2" />
                          View Submission
                        </Button>
                      )}
                      {assignment.attachments && assignment.attachments.length > 0 && (
                        <Button 
                          variant="ghost" 
                          size="sm"
                          className="w-full text-xs"
                          onClick={() => {/* Handle download attachments */}}
                        >
                          <Download className="w-3 h-3 mr-1" />
                          Download Materials ({assignment.attachments.length})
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
              {filter === 'all' ? 'No Assignments Found' : `No ${filter.charAt(0).toUpperCase() + filter.slice(1)} Assignments`}
            </h3>
            <p className="text-gray-600 mb-4">
              {filter === 'all' 
                ? "There are no assignments available at the moment. Check back later!"
                : `You don't have any ${filter} assignments right now.`
              }
            </p>
            {filter !== 'all' && (
              <Button 
                variant="outline" 
                onClick={() => setFilter('all')}
              >
                View All Assignments
              </Button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default StudentAssignmentsPage;