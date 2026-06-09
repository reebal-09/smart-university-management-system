import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import 'bootstrap/dist/css/bootstrap.min.css';

import Login from './pages/auth/Login.jsx';
import Register from './pages/auth/Register.jsx';
import Dashboard from './pages/Dashboard.jsx';
import StudentList from './pages/student/StudentList.jsx';
import StudentForm from './pages/student/StudentForm.jsx';
import FacultyList from './pages/faculty/FacultyList.jsx';
import FacultyForm from './pages/faculty/FacultyForm.jsx';
import CourseList from './pages/course/CourseList.jsx';
import CourseForm from './pages/course/CourseForm.jsx';
import AttendanceList from './pages/attendance/AttendanceList.jsx';
import GradeList from './pages/grade/GradeList.jsx';
import EnrollmentList from './pages/enrollment/EnrollmentList';
import AssignmentList from './pages/assignment/AssignmentList.jsx';
import AiPerformance from './pages/ai/AiPerformance.jsx';
import AuditLogs from './pages/audit/AuditLogs.jsx';
import { isAuthenticated, hasAnyRole } from './utils/auth';
import Starfield from './components/Starfield.jsx';

const PrivateRoute = ({ children }) => {
  return isAuthenticated() ? children : <Navigate to="/login" />;
};

const RoleRoute = ({ roles, children }) => {
  if (!isAuthenticated()) return <Navigate to="/login" />;
  return hasAnyRole(...roles) ? children : <Navigate to="/dashboard" />;
};

function App() {
  return (
    <>
      <Starfield />
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Navigate to="/login" />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          <Route path="/dashboard" element={
            <PrivateRoute><Dashboard /></PrivateRoute>
          } />
          <Route path="/students" element={
            <RoleRoute roles={['ADMIN', 'FACULTY', 'STUDENT']}><StudentList /></RoleRoute>
          } />
          <Route path="/students/add" element={
            <RoleRoute roles={['ADMIN']}><StudentForm /></RoleRoute>
          } />
          <Route path="/students/edit/:id" element={
            <RoleRoute roles={['ADMIN']}><StudentForm /></RoleRoute>
          } />
          <Route path="/faculty" element={
            <RoleRoute roles={['ADMIN', 'FACULTY']}><FacultyList /></RoleRoute>
          } />
          <Route path="/faculty/add" element={
            <RoleRoute roles={['ADMIN']}><FacultyForm /></RoleRoute>
          } />
          <Route path="/faculty/edit/:id" element={
            <RoleRoute roles={['ADMIN']}><FacultyForm /></RoleRoute>
          } />
          <Route path="/courses" element={
            <RoleRoute roles={['ADMIN', 'FACULTY', 'STUDENT']}><CourseList /></RoleRoute>
          } />
          <Route path="/courses/add" element={
            <RoleRoute roles={['ADMIN']}><CourseForm /></RoleRoute>
          } />
          <Route path="/courses/edit/:id" element={
            <RoleRoute roles={['ADMIN']}><CourseForm /></RoleRoute>
          } />
          <Route path="/attendance" element={
            <RoleRoute roles={['ADMIN', 'FACULTY', 'STUDENT']}><AttendanceList /></RoleRoute>
          } />
          <Route path="/grades" element={
            <RoleRoute roles={['ADMIN', 'FACULTY', 'STUDENT']}><GradeList /></RoleRoute>
          } />
          <Route path="/enrollments" element={
            <RoleRoute roles={['ADMIN', 'FACULTY', 'STUDENT']}><EnrollmentList /></RoleRoute>
          } />
          <Route path="/assignments" element={
            <RoleRoute roles={['ADMIN', 'FACULTY', 'STUDENT']}><AssignmentList /></RoleRoute>
          } />
          <Route path="/ai-performance" element={
            <RoleRoute roles={['ADMIN', 'FACULTY', 'STUDENT']}><AiPerformance /></RoleRoute>
          } />
          <Route path="/audit-logs" element={
            <RoleRoute roles={['ADMIN']}><AuditLogs /></RoleRoute>
          } />
        </Routes>
      </BrowserRouter>
    </>
  );
}

export default App;
