import api from './api';

export async function fetchStudents() {
  const response = await api.get('/students');
  return response.data;
}

export async function fetchStudentById(id) {
  const response = await api.get(`/students/${id}`);
  return response.data;
}

export async function fetchStudentGeneralAverage(studentId) {
  const response = await api.get(`/students/${studentId}/average`);
  return response.data;
}

export async function createStudent(studentData) {
  const response = await api.post('/students', studentData);
  return response.data;
}

export async function updateStudent(id, studentData) {
  const response = await api.put(`/students/${id}`, studentData);
  return response.data;
}

export async function deleteStudent(id) {
  await api.delete(`/students/${id}`);
}
