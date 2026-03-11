import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/Login';
import Register from './pages/Register';
import DashboardLayout from './layout/DashboardLayout';
import StudentDashboard from './pages/student/StudentDashboard';
import StudentSchedule from './pages/student/StudentSchedule';
import StudentGrades from './pages/student/StudentGrades';
import StudentAnnouncements from './pages/student/StudentAnnouncements';
import StudentAssignments from './pages/student/StudentAssignments';
import StudentMessages from './pages/student/StudentMessages';
import StudentSupport from './pages/student/StudentSupport';
import StudentCourseView from './pages/student/StudentCourseView';

import FacultyDashboard from './pages/faculty/FacultyDashboard';
import FacultyAttendance from './pages/faculty/FacultyAttendance';
import FacultySyllabusDetails from './pages/faculty/FacultySyllabusDetails';
import FacultyMessages from './pages/faculty/FacultyMessages';
import FacultyCourses from './pages/faculty/FacultyCourses';
import FacultyGrades from './pages/faculty/FacultyGrades';
import FacultyAssignments from './pages/faculty/FacultyAssignments';
import FacultyAnnouncements from './pages/faculty/FacultyAnnouncements';
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminTickets from './pages/admin/AdminTickets';
import UserManagement from './pages/admin/UserManagement';
import RoleManagement from './pages/admin/RoleManagement';
import AdminSettings from './pages/admin/AdminSettings';
import NotificationsPage from './pages/NotificationsPage';
import Profile from './pages/Profile';
import RoleBasedRedirect from './components/auth/RoleBasedRedirect';

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/" element={<Navigate to="/login" replace />} />

        {/* Dashboard Routes */}
        <Route path="/dashboard" element={<DashboardLayout />}>
          <Route index element={<RoleBasedRedirect />} />
          <Route path="student" element={<StudentDashboard />} />
          <Route path="student/schedule" element={<StudentSchedule />} />
          <Route path="student/grades" element={<StudentGrades />} />
          <Route path="student/announcements" element={<StudentAnnouncements />} />
          <Route path="student/assignments" element={<StudentAssignments />} />
          <Route path="student/messages" element={<StudentMessages />} />
          <Route path="student/support" element={<StudentSupport />} />
          <Route path="student/feedback" element={<StudentSupport />} />
          <Route path="student/tech-support" element={<StudentSupport />} />
          <Route path="student/course/:courseId" element={<StudentCourseView />} />

          <Route path="profile" element={<Profile />} />
          <Route path="notifications" element={<NotificationsPage />} />

          {/* Faculty Routes */}
          <Route path="faculty" element={<FacultyDashboard />} />
          <Route path="faculty/attendance" element={<FacultyAttendance />} />
          <Route path="faculty/syllabus" element={<FacultySyllabusDetails />} />
          <Route path="faculty/messages" element={<FacultyMessages />} />
          <Route path="faculty/courses" element={<FacultyCourses />} />
          <Route path="faculty/grades" element={<FacultyGrades />} />
          <Route path="faculty/assignments" element={<FacultyAssignments />} />
          <Route path="faculty/announcements" element={<FacultyAnnouncements />} />

          {/* Admin Routes */}
          <Route path="admin" element={<AdminDashboard />} />
          <Route path="admin/tickets" element={<AdminTickets />} />
          <Route path="admin/users" element={<UserManagement />} />
          <Route path="admin/roles" element={<RoleManagement />} />
          <Route path="admin/settings" element={<AdminSettings />} />

        </Route>
      </Routes>
    </Router>
  );
}

export default App;
