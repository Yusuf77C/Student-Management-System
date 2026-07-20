import { useCallback, useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import CourseModal from '../components/CourseModal';
import PageCard from '../components/PageCard';
import PageHeader from '../components/PageHeader';
import { useToast } from '../contexts/ToastContext';
import {
  createCourse,
  deleteCourse,
  fetchCourses,
  updateCourse,
} from '../services/courseService';

function Courses() {
  const navigate = useNavigate();
  const location = useLocation();
  const { showToast } = useToast();

  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState('add');
  const [selectedCourse, setSelectedCourse] = useState(null);

  const loadCourses = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const data = await fetchCourses();
      setCourses(data);
    } catch (err) {
      setError(err.message || 'Dersler yüklenemedi.');
      showToast(err.message || 'Dersler yüklenemedi.', 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    loadCourses();
  }, [loadCourses]);

  useEffect(() => {
    if (location.state?.openAddModal) {
      setModalMode('add');
      setSelectedCourse(null);
      setModalOpen(true);
      navigate(location.pathname, { replace: true, state: null });
    }
  }, [location.state, location.pathname, navigate]);

  const openAddModal = () => {
    setModalMode('add');
    setSelectedCourse(null);
    setModalOpen(true);
  };

  const openEditModal = (course) => {
    setModalMode('edit');
    setSelectedCourse(course);
    setModalOpen(true);
  };

  const closeModal = () => {
    if (!saving) {
      setModalOpen(false);
      setSelectedCourse(null);
    }
  };

  const handleSave = async (formData) => {
    setSaving(true);

    try {
      if (modalMode === 'edit' && selectedCourse) {
        await updateCourse(selectedCourse.id, formData);
        showToast('Ders başarıyla güncellendi.');
      } else {
        await createCourse(formData);
        showToast('Ders başarıyla oluşturuldu.');
      }

      setModalOpen(false);
      setSelectedCourse(null);
      await loadCourses();
    } catch (err) {
      showToast(err.message || 'Ders kaydedilemedi.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (course) => {
    try {
      await deleteCourse(course.id);
      showToast('Ders başarıyla silindi.');
      await loadCourses();
    } catch (err) {
      showToast(err.message || 'Ders silinemedi.', 'error');
    }
  };

  return (
    <div>
      <PageHeader
        title="Dersler"
        subtitle="Ders kataloğunu ve akademik programları yönetin."
      />

      <PageCard
        title="Ders Kataloğu"
        description="Mevcut tüm dersleri görüntüleyin, ekleyin, düzenleyin ve yönetin."
      >
        <div className="mb-4 flex justify-end">
          <button
            type="button"
            onClick={openAddModal}
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-indigo-700"
          >
            + Ders Ekle
          </button>
        </div>

        {error && !loading && courses.length === 0 && (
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
                    Ders Adı
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                    İşlemler
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 bg-white">
                {loading ? (
                  <tr>
                    <td colSpan={2} className="px-4 py-12 text-center">
                      <span className="inline-flex items-center gap-2 text-sm text-slate-500">
                        <span className="h-5 w-5 animate-spin rounded-full border-2 border-slate-200 border-t-indigo-600" />
                        Dersler yükleniyor...
                      </span>
                    </td>
                  </tr>
                ) : courses.length === 0 ? (
                  <tr>
                    <td colSpan={2} className="px-4 py-12 text-center text-sm text-slate-500">
                      Ders bulunamadı
                    </td>
                  </tr>
                ) : (
                  courses.map((course) => (
                    <tr key={course.id} className="transition hover:bg-slate-50">
                      <td className="whitespace-nowrap px-4 py-3 text-sm font-medium text-slate-900">
                        {course.courseName}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3">
                        <div className="flex flex-wrap gap-2">
                          <button
                            type="button"
                            onClick={() => openEditModal(course)}
                            className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-700"
                          >
                            Düzenle
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDelete(course)}
                            className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-rose-600 transition hover:border-rose-200 hover:bg-rose-50"
                          >
                            Sil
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

      <CourseModal
        isOpen={modalOpen}
        mode={modalMode}
        initialData={selectedCourse}
        saving={saving}
        onClose={closeModal}
        onSave={handleSave}
      />
    </div>
  );
}

export default Courses;
