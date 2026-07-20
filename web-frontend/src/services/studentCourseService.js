import api from './api';

export async function fetchStudentCourses() {
  const response = await api.get('/student-courses');
  return response.data;
}

export async function fetchStudentCoursesByStudentId(studentId) {
  const response = await api.get(`/student-courses/student/${studentId}`);
  return response.data;
}

export async function assignStudentCourse(data) {
  const response = await api.post('/student-courses', data);
  return response.data;
}

export async function updateStudentCourse(id, data) {
  const response = await api.put(`/student-courses/${id}`, data);
  return response.data;
}

export async function deleteStudentCourse(id) {
  await api.delete(`/student-courses/${id}`);
}
