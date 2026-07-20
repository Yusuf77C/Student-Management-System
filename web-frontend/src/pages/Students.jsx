import { useCallback, useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import PageCard from '../components/PageCard';
import PageHeader from '../components/PageHeader';
import StudentModal from '../components/StudentModal';
import { useToast } from '../contexts/ToastContext';
import {
  createStudent,
  deleteStudent,
  fetchStudents,
  updateStudent,
} from '../services/studentService';

function Students() {
  const navigate = useNavigate();
  const location = useLocation();
  const { showToast } = useToast();

  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState('add');
  const [selectedStudent, setSelectedStudent] = useState(null);

  const loadStudents = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const data = await fetchStudents();
      setStudents(data);
    } catch (err) {
      setError(err.message || 'Öğrenciler yüklenemedi.');
      showToast(err.message || 'Öğrenciler yüklenemedi.', 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    loadStudents();
  }, [loadStudents]);

  useEffect(() => {
    if (location.state?.openAddModal) {
      setModalMode('add');
      setSelectedStudent(null);
      setModalOpen(true);
      navigate(location.pathname, { replace: true, state: null });
    }
  }, [location.state, location.pathname, navigate]);

  const openAddModal = () => {
    setModalMode('add');
    setSelectedStudent(null);
    setModalOpen(true);
  };

  const openEditModal = (student) => {
    setModalMode('edit');
    setSelectedStudent(student);
    setModalOpen(true);
  };

  const closeModal = () => {
    if (!saving) {
      setModalOpen(false);
      setSelectedStudent(null);
    }
  };

  const handleSave = async (formData) => {
    setSaving(true);

    try {
      if (modalMode === 'edit' && selectedStudent) {
        await updateStudent(selectedStudent.id, formData);
        showToast('Öğrenci başarıyla güncellendi.');
      } else {
        await createStudent(formData);
        showToast('Öğrenci başarıyla oluşturuldu.');
      }

      setModalOpen(false);
      setSelectedStudent(null);
      await loadStudents();
    } catch (err) {
      showToast(err.message || 'Öğrenci kaydedilemedi.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (student) => {
    try {
      await deleteStudent(student.id);
      showToast('Öğrenci başarıyla silindi.');
      await loadStudents();
    } catch (err) {
      showToast(err.message || 'Öğrenci silinemedi.', 'error');
    }
  };

  const handleDetails = (studentId) => {
    navigate(`/students/${studentId}`);
  };

  return (
    <div>
      <PageHeader
        title="Öğrenciler"
        subtitle="Öğrenci kayıtlarını, bölümleri ve iletişim bilgilerini görüntüleyin ve yönetin."
      />

      <PageCard
        title="Öğrenci Listesi"
        description="Kayıtlı tüm öğrencileri görüntüleyin, ekleyin, düzenleyin ve yönetin."
      >
        <div className="mb-4 flex justify-end">
          <button
            type="button"
            onClick={openAddModal}
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-indigo-700"
          >
            + Öğrenci Ekle
          </button>
        </div>

        {error && !loading && students.length === 0 && (
          <div className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
            {error}
          </div>
        )}

        <div className="overflow-hidden rounded-xl border border-slate-200">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200">
              <thead className="bg-slate-50">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Ad
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                    E-posta
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Bölüm
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                    İşlemler
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 bg-white">
                {loading ? (
                  <tr>
                    <td colSpan={4} className="px-4 py-12 text-center">
                      <span className="inline-flex items-center gap-2 text-sm text-slate-500">
                        <span className="h-5 w-5 animate-spin rounded-full border-2 border-slate-200 border-t-indigo-600" />
                        Öğrenciler yükleniyor...
                      </span>
                    </td>
                  </tr>
                ) : students.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="px-4 py-12 text-center text-sm text-slate-500">
                      Öğrenci bulunamadı
                    </td>
                  </tr>
                ) : (
                  students.map((student) => (
                    <tr key={student.id} className="transition hover:bg-slate-50">
                      <td className="whitespace-nowrap px-4 py-3 text-sm font-medium text-slate-900">
                        {student.name}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-sm text-slate-600">
                        {student.email}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-sm text-slate-600">
                        {student.department}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3">
                        <div className="flex flex-wrap gap-2">
                          <button
                            type="button"
                            onClick={() => openEditModal(student)}
                            className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-700"
                          >
                            Düzenle
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDelete(student)}
                            className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-rose-600 transition hover:border-rose-200 hover:bg-rose-50"
                          >
                            Sil
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDetails(student.id)}
                            className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-indigo-600 transition hover:border-indigo-200 hover:bg-indigo-50"
                          >
                            Detay
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </PageCard>

      <StudentModal
        isOpen={modalOpen}
        mode={modalMode}
        initialData={selectedStudent}
        saving={saving}
        onClose={closeModal}
        onSave={handleSave}
      />
    </div>
  );
}

export default Students;
