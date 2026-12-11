// services/studentService.js
import api from './api';

// Convert a plain object into FormData (needed for image upload)
const toFormData = (data) => {
  const fd = new FormData();
  Object.entries(data).forEach(([key, value]) => {
    if (value === undefined || value === null) return;
    fd.append(key, value);
  });
  return fd;
};

export const getStudents = (params) => api.get('/students', { params }).then((r) => r.data);
export const getStudent = (id) => api.get(`/students/${id}`).then((r) => r.data.student);
export const createStudent = (data) => api.post('/students', toFormData(data)).then((r) => r.data);
export const updateStudent = (id, data) => api.put(`/students/${id}`, toFormData(data)).then((r) => r.data);
export const deleteStudent = (id) => api.delete(`/students/${id}`).then((r) => r.data);
