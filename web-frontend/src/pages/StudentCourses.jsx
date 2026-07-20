import { useCallback, useEffect, useMemo, useState } from 'react';
import { BookOpen } from 'lucide-react';
import { useLocation, useNavigate } from 'react-router-dom';
import PageCard from '../components/PageCard';
import PageHeader from '../components/PageHeader';
import StudentCourseModal from '../components/StudentCourseModal';
import StudentCoursesDetailModal from '../components/StudentCoursesDetailModal';
import { useToast } from '../contexts/ToastContext';
import { fetchCourses } from '../services/courseService';
import {
  assignStudentCourse,
  deleteStudentCourse,
  fetchStudentCourses,
  updateStudentCourse,
} from '../services/studentCourseService';
import { fetchStudents } from '../services/studentService';
import { findStudentGroup, groupStudentCoursesByStudent } from '../utils/studentCourseUtils';

function StudentCourses() {
  const navigate = useNavigate();
  const location = useLocation();
  const { showToast } = useToast();

  const [records, setRecords] = useState([]);
  const [students, setStudents] = useState([]);
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);

  const [detailModalOpen, setDetailModalOpen] = useState(false);
  const [selectedStudentId, setSelectedStudentId] = useState(null);

  const [assignModalOpen, setAssignModalOpen] = useState(false);
  const [assignModalMode, setAssignModalMode] = useState('add');
  const [selectedRecord, setSelectedRecord] = useState(null);
  const [defaultStudentId, setDefaultStudentId] = useState(null);

  const studentGroups = useMemo(
    () => groupStudentCoursesByStudent(students, records),
    [students, records],
  );

  const selectedStudentGroup = useMemo(
    () => findStudentGroup(studentGroups, selectedStudentId),
    [studentGroups, selectedStudentId],
  );

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const [studentCourses, studentsData, coursesData] = await Promise.all([
        fetchStudentCourses(),
        fetchStudents(),
        fetchCourses(),
      ]);
      setRecords(studentCourses);
      setStudents(studentsData);
      setCourses(coursesData);
    } catch (err) {
      setError(err.message || 'Öğrenci ders kayıtları yüklenemedi.');
      showToast(err.message || 'Öğrenci ders kayıtları yüklenemedi.', 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  useEffect(() => {
    if (location.state?.openAddModal) {
      openAssignModal();
      navigate(location.pathname, { replace: true, state: null });
    }
  }, [location.state, location.pathname, navigate]);

  const openDetailModal = (studentId) => {
    setSelectedStudentId(studentId);
    setDetailModalOpen(true);
  };

  const closeDetailModal = () => {
    setDetailModalOpen(false);
    setSelectedStudentId(null);
  };

  const openAssignModal = (studentId = null) => {
    setAssignModalMode('add');
    setSelectedRecord(null);
    setDefaultStudentId(studentId);
    setAssignModalOpen(true);
  };

  const openEditModal = (record) => {
    setAssignModalMode('edit');
    setSelectedRecord(record);
    setDefaultStudentId(record.studentId);
    setAssignModalOpen(true);
  };

  const closeAssignModal = () => {
    if (!saving) {
      setAssignModalOpen(false);
      setSelectedRecord(null);
      setDefaultStudentId(null);
    }
  };

  const handleSave = async (formData) => {
    setSaving(true);

    try {
      if (assignModalMode === 'edit' && selectedRecord) {
        await updateStudentCourse(selectedRecord.id, formData);
        showToast('Öğrenci ders kaydı başarıyla güncellendi.');
      } else {
        await assignStudentCourse(formData);
        showToast('Ders başarıyla atandı.');
      }

      setAssignModalOpen(false);
      setSelectedRecord(null);
      setDefaultStudentId(null);
      await loadData();
    } catch (err) {
      showToast(err.message || 'Öğrenci ders kaydı kaydedilemedi.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (record) => {
    try {
      await deleteStudentCourse(record.id);
      showToast('Öğrenci ders kaydı başarıyla silindi.');
      await loadData();
    } catch (err) {
      showToast(err.message || 'Öğrenci ders kaydı silinemedi.', 'error');
    }
  };

  return (
    <div>
      <PageHeader
        title="Öğrenci Dersleri"
        subtitle="Öğrenci bazında ders kayıtlarını yönetin ve akademik performansı takip edin."
      />

      <PageCard
        title="Öğrenci Yönetim Paneli"
        description="Her öğrenci yalnızca bir kez listelenir. Detayları görüntülemek için dersleri inceleyin."
      >
        <div className="mb-4 flex justify-end">
          <button
            type="button"
            onClick={() => openAssignModal()}
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-indigo-700"
          >
            + Ders Ata
          </button>
        </div>

        {error && !loading && studentGroups.length === 0 && (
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
                    Öğrenci Adı
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Bölüm
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Aldığı Ders Sayısı
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Genel Ortalama
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                    İşlemler
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 bg-white">
                {loading ? (
                  <tr>
                    <td colSpan={5} className="px-4 py-12 text-center">
                      <span className="inline-flex items-center gap-2 text-sm text-slate-500">
                        <span className="h-5 w-5 animate-spin rounded-full border-2 border-slate-200 border-t-indigo-600" />
                        Öğrenci ders kayıtları yükleniyor...
                      </span>
                    </td>
                  </tr>
                ) : studentGroups.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-4 py-12 text-center text-sm text-slate-500">
                      Henüz ders kaydı bulunan öğrenci yok
                    </td>
                  </tr>
                ) : (
                  studentGroups.map((group) => (
                    <tr key={group.studentId} className="transition hover:bg-slate-50">
                      <td className="whitespace-nowrap px-4 py-3 text-sm font-medium text-slate-900">
                        {group.studentName}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-sm text-slate-600">
                        {group.department}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-sm text-slate-600">
                        {group.courseCount}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-sm font-semibold text-indigo-700">
                        {Number(group.generalAverage).toFixed(2)}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3">
                        <button
                          type="button"
                          onClick={() => openDetailModal(group.studentId)}
                          className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-indigo-600 transition hover:border-indigo-200 hover:bg-indigo-50"
                        >
                          <BookOpen className="h-4 w-4" strokeWidth={1.8} />
                          Dersleri Gör
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </PageCard>

      <StudentCoursesDetailModal
        isOpen={detailModalOpen}
        studentGroup={selectedStudentGroup}
        onClose={closeDetailModal}
        onEditCourse={openEditModal}
        onDeleteCourse={handleDelete}
        onAssignCourse={openAssignModal}
      />

      <StudentCourseModal
        isOpen={assignModalOpen}
        mode={assignModalMode}
        initialData={selectedRecord}
        students={students}
        courses={courses}
        saving={saving}
        defaultStudentId={defaultStudentId}
        onClose={closeAssignModal}
        onSave={handleSave}
      />
    </div>
  );
}

export default StudentCourses;
