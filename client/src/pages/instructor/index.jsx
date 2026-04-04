// Updated Instructor Dashboard - Replace your existing instructor dashboard with this

import InstructorCourses from "@/components/instructor-view/courses";
import InstructorDashboard from "@/components/instructor-view/dashboard";
import InstructorQuizzes from "@/components/instructor-view/quizzes";
import InstructorAssignments from "@/components/instructor-view/assignments";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent } from "@/components/ui/tabs";
import { AuthContext } from "@/context/auth-context";
import { InstructorContext } from "@/context/instructor-context";
import { QuizAssignmentContext } from "@/context/quiz-assignment-context";
import { fetchInstructorCourseListService } from "@/services";
import { 
  BarChart, 
  Book, 
  LogOut, 
  User, 
  FileText, 
  ClipboardList 
} from "lucide-react";
import { useContext, useEffect, useState } from "react";

function InstructorDashboardpage() {
  const [activeTab, setActiveTab] = useState("dashboard");
  const [loading, setLoading] = useState(true);

  const { resetCredentials, auth } = useContext(AuthContext);
  const { instructorCoursesList, setInstructorCoursesList } = useContext(InstructorContext);
  const { 
    fetchInstructorQuizzes, 
    fetchInstructorAssignments,
    instructorQuizList,
    instructorAssignmentList 
  } = useContext(QuizAssignmentContext);

  // Get instructor name from auth context
  const instructorName = auth?.user?.userName || auth?.user?.userEmail || "Instructor";
  const instructorEmail = auth?.user?.userEmail || "";
  
  // Get first name for welcome message
  const firstName = instructorName.includes('@') 
    ? instructorName.split('@')[0] 
    : instructorName.split(' ')[0];

  // Get initials for avatar
  const getInitials = (name) => {
    if (name.includes('@')) {
      return name.charAt(0).toUpperCase();
    }
    return name.split(' ').map(n => n.charAt(0)).join('').toUpperCase().slice(0, 2);
  };

  // Fetch all data from API
  async function fetchAllData() {
    try {
      // Fetch courses
      const coursesResponse = await fetchInstructorCourseListService();
      if (coursesResponse?.success) {
        setInstructorCoursesList(coursesResponse?.data || []);
      }

      // Fetch quizzes and assignments
      await fetchInstructorQuizzes();
      await fetchInstructorAssignments();
      
    } catch (err) {
      console.error("Failed to fetch data:", err);
      setInstructorCoursesList([]);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchAllData();
  }, []);

  const menuItems = [
    {
      icon: BarChart,
      label: "Dashboard",
      value: "dashboard",
      component: (
        <InstructorDashboard
          listOfCourses={instructorCoursesList.length ? instructorCoursesList : []}
        />
      ),
    },
    {
      icon: Book,
      label: "Courses",
      value: "courses",
      component: (
        <InstructorCourses
          listOfCourses={instructorCoursesList.length ? instructorCoursesList : []}
        />
      ),
    },
    {
      icon: FileText,
      label: "Quizzes",
      value: "quizzes",
      component: <InstructorQuizzes />,
    },
    {
      icon: ClipboardList,
      label: "Assignments",
      value: "assignments",
      component: <InstructorAssignments />,
    },
    {
      icon: LogOut,
      label: "Logout",
      value: "logout",
      component: null,
    },
  ];

  function handleLogout() {
    resetCredentials();
    sessionStorage.clear();
  }

  // Get dashboard stats
  const getDashboardStats = () => {
    const totalCourses = instructorCoursesList.length;
    const totalQuizzes = instructorQuizList.length;
    const totalAssignments = instructorAssignmentList.length;
    const totalStudents = instructorCoursesList.reduce(
      (acc, course) => acc + (course.students?.length || 0), 
      0
    );

    return {
      totalCourses,
      totalQuizzes,
      totalAssignments,
      totalStudents
    };
  };

  const stats = getDashboardStats();

  return (
    <div className="flex h-full min-h-screen bg-gray-100">
      <aside className="w-64 bg-white shadow-md hidden md:block">
        <div className="p-4">
          <h2 className="text-2xl font-bold mb-4">Instructor Portal</h2>
          
          {/* Instructor Profile Section */}
          <div className="mb-6 p-4 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg border border-blue-100">
            <div className="flex items-center mb-3">
              <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-indigo-600 rounded-full flex items-center justify-center text-white font-bold text-lg mr-3">
                {getInitials(instructorName)}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-gray-900 truncate">
                  {instructorName}
                </p>
                <p className="text-xs text-gray-500 truncate">
                  {instructorEmail}
                </p>
              </div>
            </div>
            <div className="flex items-center text-xs text-blue-600">
              <User className="w-3 h-3 mr-1" />
              <span className="font-medium">Instructor</span>
            </div>
          </div>

          {/* Quick Stats */}
          <div className="mb-6 p-3 bg-gray-50 rounded-lg">
            <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">
              Quick Stats
            </h3>
            <div className="grid grid-cols-2 gap-2 text-xs">
              <div className="text-center p-2 bg-white rounded">
                <div className="font-bold text-blue-600">{stats.totalCourses}</div>
                <div className="text-gray-500">Courses</div>
              </div>
              <div className="text-center p-2 bg-white rounded">
                <div className="font-bold text-green-600">{stats.totalStudents}</div>
                <div className="text-gray-500">Students</div>
              </div>
              <div className="text-center p-2 bg-white rounded">
                <div className="font-bold text-purple-600">{stats.totalQuizzes}</div>
                <div className="text-gray-500">Quizzes</div>
              </div>
              <div className="text-center p-2 bg-white rounded">
                <div className="font-bold text-orange-600">{stats.totalAssignments}</div>
                <div className="text-gray-500">Tasks</div>
              </div>
            </div>
          </div>

          <nav>
            {menuItems.map((menuItem) => (
              <Button
                className="w-full justify-start mb-2"
                key={menuItem.value}
                variant={activeTab === menuItem.value ? "secondary" : "ghost"}
                onClick={
                  menuItem.value === "logout"
                    ? handleLogout
                    : () => setActiveTab(menuItem.value)
                }
              >
                <menuItem.icon className="mr-2 h-4 w-4" />
                {menuItem.label}
                {/* Show count badges */}
                {menuItem.value === "quizzes" && instructorQuizList.length > 0 && (
                  <span className="ml-auto bg-purple-100 text-purple-800 text-xs px-2 py-1 rounded-full">
                    {instructorQuizList.length}
                  </span>
                )}
                {menuItem.value === "assignments" && instructorAssignmentList.length > 0 && (
                  <span className="ml-auto bg-orange-100 text-orange-800 text-xs px-2 py-1 rounded-full">
                    {instructorAssignmentList.length}
                  </span>
                )}
              </Button>
            ))}
          </nav>
        </div>
      </aside>
      
      <main className="flex-1 p-8 overflow-y-auto">
        <div className="max-w-7xl mx-auto">
          {/* Welcome Header */}
          <div className="mb-8 bg-white rounded-lg shadow-sm p-6 border border-gray-200">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-3xl font-bold text-gray-900 mb-2">
                  Welcome back, {firstName}! 👋
                </h1>
                <p className="text-gray-600">
                  Manage your courses, quizzes, and assignments from your dashboard.
                </p>
              </div>
              <div className="hidden md:block">
                <div className="text-right">
                  <p className="text-sm text-gray-500">Logged in as</p>
                  <p className="font-semibold text-gray-900">{instructorName}</p>
                  <div className="flex items-center justify-end mt-1">
                    <div className="w-2 h-2 bg-green-500 rounded-full mr-2"></div>
                    <span className="text-xs text-green-600 font-medium">Online</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Mobile Navigation */}
          <div className="md:hidden mb-6 bg-white rounded-lg shadow-sm p-4 border border-gray-200">
            <div className="flex items-center mb-4">
              <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-indigo-600 rounded-full flex items-center justify-center text-white font-bold mr-3">
                {getInitials(instructorName)}
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-gray-900 truncate">
                  {instructorName}
                </p>
                <p className="text-sm text-gray-500 truncate">
                  {instructorEmail}
                </p>
              </div>
              <div className="flex items-center">
                <div className="w-2 h-2 bg-green-500 rounded-full mr-1"></div>
                <span className="text-xs text-green-600 font-medium">Online</span>
              </div>
            </div>

            {/* Mobile Navigation Buttons */}
            <div className="flex flex-wrap gap-2">
              {menuItems.slice(0, -1).map((menuItem) => (
                <Button
                  key={menuItem.value}
                  variant={activeTab === menuItem.value ? "default" : "outline"}
                  size="sm"
                  onClick={() => setActiveTab(menuItem.value)}
                  className="text-xs"
                >
                  <menuItem.icon className="mr-1 h-3 w-3" />
                  {menuItem.label}
                </Button>
              ))}
              <Button
                variant="outline"
                size="sm"
                onClick={handleLogout}
                className="text-xs text-red-600 hover:text-red-800"
              >
                <LogOut className="mr-1 h-3 w-3" />
                Logout
              </Button>
            </div>
          </div>

          {loading ? (
            <div className="bg-white rounded-lg shadow-sm p-8 text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
              <p className="text-gray-600">Loading your dashboard...</p>
            </div>
          ) : (
            <Tabs value={activeTab} onValueChange={setActiveTab}>
              {menuItems.map((menuItem) => (
                <TabsContent key={menuItem.value} value={menuItem.value}>
                  {menuItem.component}
                </TabsContent>
              ))}
            </Tabs>
          )}
        </div>
      </main>
    </div>
  );
}

export default InstructorDashboardpage;