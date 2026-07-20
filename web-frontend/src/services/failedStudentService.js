import api from './api';
import { fetchStudentCourses } from './studentCourseService';
import { fetchStudents } from './studentService';

const FAILED_STUDENTS_ENDPOINTS = ['/students/failed', '/failed-students'];

async function fetchFailedStudentsRaw() {
  let lastError;

  for (const endpoint of FAILED_STUDENTS_ENDPOINTS) {
    try {
      const response = await api.get(endpoint);
      return response.data;
    } catch (error) {
      lastError = error;
      if (error.response?.status !== 404) {
        throw error;
      }
    }
  }

  throw lastError || new Error('Başarısız öğrenciler endpoint\'i bulunamadı.');
}

function buildFailedCourseCountMap(studentCourses) {
  return studentCourses.reduce((counts, record) => {
    if (record.status === 'FAILED') {
      const studentId = record.studentId;
      counts[studentId] = (counts[studentId] || 0) + 1;
    }
    return counts;
  }, {});
}

export async function fetchFailedStudents() {
  const [failedStudents, students, studentCourses] = await Promise.all([
    fetchFailedStudentsRaw(),
    fetchStudents(),
    fetchStudentCourses(),
  ]);

  const studentMap = Object.fromEntries(students.map((student) => [student.id, student]));
  const failedCourseCountMap = buildFailedCourseCountMap(studentCourses);

  return failedStudents.map((student) => ({
    studentId: student.studentId,
    studentName: student.studentName,
    generalAverage: student.generalAverage,
    department: studentMap[student.studentId]?.department ?? '—',
    failedCourseCount: failedCourseCountMap[student.studentId] ?? 0,
    status: 'FAILED',
  }));
}
