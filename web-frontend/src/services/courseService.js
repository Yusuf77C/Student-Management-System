import api from './api';

export async function fetchCourses() {
  const response = await api.get('/courses');
  return response.data;
}

export async function createCourse(courseData) {
  const response = await api.post('/courses', courseData);
  return response.data;
}

export async function updateCourse(id, courseData) {
  const response = await api.put(`/courses/${id}`, courseData);
  return response.data;
}

export async function deleteCourse(id) {
  await api.delete(`/courses/${id}`);
}
