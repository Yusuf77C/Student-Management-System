import api from './api';
import { fetchStudentCourses } from './studentCourseService';
import { fetchStudents } from './studentService';

export async function fetchDashboardStatistics() {
  const response = await api.get('/dashboard');
  return response.data;
}

function groupByStudentId(studentCourses) {
  return studentCourses.reduce((groups, record) => {
    const key = record.studentId;
    if (!groups[key]) {
      groups[key] = [];
    }
    groups[key].push(record);
    return groups;
  }, {});
}

function groupByCourseId(studentCourses) {
  return studentCourses.reduce((groups, record) => {
    const key = record.courseId;
    if (!groups[key]) {
      groups[key] = [];
    }
    groups[key].push(record);
    return groups;
  }, {});
}

function calculateGeneralAverage(enrollments) {
  if (enrollments.length === 0) {
    return 0;
  }
  const sum = enrollments.reduce((total, record) => total + record.average, 0);
  return sum / enrollments.length;
}

function findTopStudent(students, studentCourses) {
  const coursesByStudentId = groupByStudentId(studentCourses);
  let topStudent = null;

  students.forEach((student) => {
    const enrollments = coursesByStudentId[student.id] || [];
    const generalAverage = calculateGeneralAverage(enrollments);

    if (!topStudent || generalAverage > topStudent.generalAverage) {
      topStudent = {
        studentId: student.id,
        studentName: student.name,
        department: student.department,
        generalAverage,
      };
    }
  });

  return topStudent;
}

function findTopCourse(studentCourses) {
  const coursesByCourseId = groupByCourseId(studentCourses);
  let topCourse = null;

  Object.values(coursesByCourseId).forEach((enrollments) => {
    const averageScore = calculateGeneralAverage(enrollments);
    const sample = enrollments[0];

    if (!topCourse || averageScore > topCourse.averageScore) {
      topCourse = {
        courseId: sample.courseId,
        courseName: sample.courseName,
        averageScore,
      };
    }
  });

  return topCourse;
}

function buildRecentActivities(students, studentCourses, limit = 6) {
  const studentActivities = students.map((student) => ({
    id: `student-${student.id}`,
    sortKey: student.id,
    type: 'student',
    title: student.name,
    description: 'Yeni öğrenci kaydı oluşturuldu',
  }));

  const assignmentActivities = studentCourses.map((record) => ({
    id: `assignment-${record.id}`,
    sortKey: record.id,
    type: 'assignment',
    title: `${record.studentName} → ${record.courseName}`,
    description: 'Ders ataması yapıldı',
  }));

  return [...studentActivities, ...assignmentActivities]
    .sort((a, b) => b.sortKey - a.sortKey)
    .slice(0, limit);
}

export async function fetchFullDashboardData() {
  const [statistics, students, studentCourses] = await Promise.all([
    fetchDashboardStatistics(),
    fetchStudents(),
    fetchStudentCourses(),
  ]);

  const successRate =
    statistics.totalStudents === 0
      ? 0
      : (statistics.passedStudents / statistics.totalStudents) * 100;

  return {
    statistics,
    successRate,
    topStudent: findTopStudent(students, studentCourses),
    topCourse: findTopCourse(studentCourses),
    recentActivities: buildRecentActivities(students, studentCourses),
  };
}
