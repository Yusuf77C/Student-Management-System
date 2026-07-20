import { Navigate, Route, Routes } from 'react-router-dom';
import MainLayout from './layouts/MainLayout';
import Courses from './pages/Courses';
import Dashboard from './pages/Dashboard';
import FailedStudents from './pages/FailedStudents';
import StudentCourses from './pages/StudentCourses';
import StudentDetails from './pages/StudentDetails';
import Students from './pages/Students';

function App() {
  return (
    <Routes>
      <Route path="/" element={<MainLayout />}>
        <Route index element={<Dashboard />} />
        <Route path="students" element={<Students />} />
        <Route path="students/:id" element={<StudentDetails />} />
        <Route path="courses" element={<Courses />} />
        <Route path="student-courses" element={<StudentCourses />} />
        <Route path="failed-students" element={<FailedStudents />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
}

export default App;
