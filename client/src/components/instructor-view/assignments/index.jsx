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
  Calendar,
  Users,
  FileText,
  Clock,
  AlertTriangle,
  CheckCircle,
  XCircle,
} from "lucide-react";
import { useContext, useEffect, useState } from "react";

function InstructorAssignments() {
  const {
    instructorAssignmentList,
    fetchInstructorAssignments,
    deleteAssignment,
    loading,
  } = useContext(QuizAssignmentContext);
  const { auth } = useContext(AuthContext);

  const [deleteLoading, setDeleteLoading] = useState(null);

  useEffect(() => {
    fetchInstructorAssignments();
  }, []);

  const handleDeleteAssignment = async (assignmentId, assignmentTitle) => {
    if (!confirm(`Are you sure you want to delete the assignment "${assignmentTitle}"? This action cannot be undone.`)) {
      return;
    }

    try {
      setDeleteLoading(assignmentId);
      const response = await deleteAssignment(assignmentId);
      if (response.success) {
        alert("Assignment deleted successfully!");
      } else {
        alert("Failed to delete assignment. Please try again.");
      }
    } catch (error) {
      console.error("Delete assignment error:", error);
      alert("Error deleting assignment. Please try again.");
    } finally {
      setDeleteLoading(null);
    }
  };

  const getAssignmentStats = () => {
    const totalAssignments = instructorAssignmentList.length;
    const totalSubmissions = instructorAssignmentList.reduce(
      (acc, assignment) => acc + (assignment.submissions?.length || 0), 
      0
    );
    const overdue = instructorAssignmentList.filter(assignment => 
      new Date(assignment.dueDate) < new Date() && assignment.submissions?.some(sub => !sub.submittedAt)
    ).length;

    return {
      totalAssignments,
      totalSubmissions,
      overdue
    };
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getStatusInfo = (assignment) => {
    const dueDate = new Date(assignment.dueDate);
    const now = new Date();
    const isOverdue = dueDate < now;
    const submissionCount = assignment.submissions?.length || 0;

    if (isOverdue) {
      return {
        status: 'Overdue',
        color: 'bg-red-100 text-red-800',
        icon: XCircle
      };
    } else if (submissionCount > 0) {
      return {
        status: 'Active',
        color: 'bg-green-100 text-green-800',
        icon: CheckCircle
      };
    } else {
      return {
        status: 'Pending',
        color: 'bg-yellow-100 text-yellow-800',
        icon: Clock
      };
    }
  };

  const stats = getAssignmentStats();

  if (loading) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        <span className="ml-3 text-gray-600">Loading assignments...</span>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header Section */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Assignment Management</h2>
          <p className="text-gray-600">Create and manage assignments for your courses</p>
        </div>
        <Button 
          className="bg-blue-600 hover:bg-blue-700"
          onClick={() => {/* Navigate to create assignment page */}}
        >
          <Plus className="w-4 h-4 mr-2" />
          Create Assignment
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Assignments</CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">{stats.totalAssignments}</div>
            <p className="text-xs text-muted-foreground">
              Active assignments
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
              Student submissions
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Overdue</CardTitle>
            <AlertTriangle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">{stats.overdue}</div>
            <p className="text-xs text-muted-foreground">
              Past due date
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Assignments List */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <FileText className="w-5 h-5 mr-2" />
            Your Assignments
          </CardTitle>
        </CardHeader>
        <CardContent>
          {instructorAssignmentList && instructorAssignmentList.length > 0 ? (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Assignment Title</TableHead>
                    <TableHead>Course</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead className="text-center">Due Date</TableHead>
                    <TableHead className="text-center">Max Marks</TableHead>
                    <TableHead className="text-center">Submissions</TableHead>
                    <TableHead className="text-center">Status</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {instructorAssignmentList.map((assignment) => {
                    const statusInfo = getStatusInfo(assignment);
                    const StatusIcon = statusInfo.icon;
                    
                    return (
                      <TableRow key={assignment._id} className="hover:bg-gray-50">
                        <TableCell>
                          <div className="font-medium">{assignment.title}</div>
                          <div className="text-sm text-gray-500 max-w-xs truncate">
                            {assignment.description}
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="text-sm font-medium">{assignment.courseTitle}</div>
                          <div className="text-xs text-gray-500">{assignment.courseCategory}</div>
                        </TableCell>
                        <TableCell>
                          <span className="inline-flex items-center px-2 py-1 rounded-full text-xs bg-purple-100 text-purple-800 capitalize">
                            {assignment.assignmentType}
                          </span>
                        </TableCell>
                        <TableCell className="text-center">
                          <div className="flex items-center justify-center">
                            <Calendar className="w-4 h-4 mr-1 text-gray-400" />
                            <div className="text-sm">
                              <div>{formatDate(assignment.dueDate).split(',')[0]}</div>
                              <div className="text-xs text-gray-500">
                                {formatDate(assignment.dueDate).split(',')[1]}
                              </div>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell className="text-center font-medium">
                          {assignment.maxMarks}
                        </TableCell>
                        <TableCell className="text-center">
                          <span className="inline-flex items-center px-2 py-1 rounded-full text-xs bg-green-100 text-green-800">
                            {assignment.submissions?.length || 0}
                          </span>
                        </TableCell>
                        <TableCell className="text-center">
                          <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs ${statusInfo.color}`}>
                            <StatusIcon className="w-3 h-3 mr-1" />
                            {statusInfo.status}
                          </span>
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex items-center justify-end space-x-2">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => {/* Navigate to edit assignment */}}
                              className="text-blue-600 hover:text-blue-800 hover:bg-blue-50"
                            >
                              <Edit className="w-4 h-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleDeleteAssignment(assignment._id, assignment.title)}
                              disabled={deleteLoading === assignment._id}
                              className="text-red-600 hover:text-red-800 hover:bg-red-50"
                            >
                              {deleteLoading === assignment._id ? (
                                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-red-600"></div>
                              ) : (
                                <Trash2 className="w-4 h-4" />
                              )}
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>
          ) : (
            <div className="text-center py-12">
              <div className="text-gray-400 mb-4">
                <FileText className="w-16 h-16 mx-auto mb-2" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">No Assignments Created</h3>
              <p className="text-gray-600 mb-6">Get started by creating your first assignment for students</p>
              <Button 
                className="bg-blue-600 hover:bg-blue-700"
                onClick={() => {/* Navigate to create assignment page */}}
              >
                <Plus className="w-4 h-4 mr-2" />
                Create Your First Assignment
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Quick Tips */}
      <Card className="bg-gradient-to-r from-green-50 to-emerald-50 border border-green-200">
        <CardHeader>
          <CardTitle className="flex items-center text-green-900">
            <AlertTriangle className="w-5 h-5 mr-2" />
            Assignment Management Tips
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-green-800">
            <div className="flex items-start">
              <div className="w-2 h-2 bg-green-400 rounded-full mt-2 mr-3 flex-shrink-0"></div>
              <div>
                <strong>Clear Instructions:</strong> Provide detailed requirements and grading criteria
              </div>
            </div>
            <div className="flex items-start">
              <div className="w-2 h-2 bg-green-400 rounded-full mt-2 mr-3 flex-shrink-0"></div>
              <div>
                <strong>Due Dates:</strong> Set realistic deadlines considering assignment complexity
              </div>
            </div>
            <div className="flex items-start">
              <div className="w-2 h-2 bg-green-400 rounded-full mt-2 mr-3 flex-shrink-0"></div>
              <div>
                <strong>File Types:</strong> Specify accepted file formats and size limits
              </div>
            </div>
            <div className="flex items-start">
              <div className="w-2 h-2 bg-green-400 rounded-full mt-2 mr-3 flex-shrink-0"></div>
              <div>
                <strong>Feedback:</strong> Provide constructive feedback to help students improve
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

export default InstructorAssignments;