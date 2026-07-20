import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import PageCard from '../components/PageCard';
import PageHeader from '../components/PageHeader';
import { fetchFailedStudents } from '../services/failedStudentService';

function EmptyState() {
  return (
    <div className="flex flex-col items-center justify-center px-4 py-16 text-center">
      <div className="mb-4 flex h-20 w-20 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
        <svg className="h-10 w-10" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
          />
        </svg>
      </div>
      <h3 className="text-lg font-semibold text-slate-900">Başarısız öğrenci yok</h3>
      <p className="mt-2 max-w-md text-sm text-slate-500">
        Harika! Tüm öğrenciler genel ortalaması en az 50 olan geçme eşiğini karşılıyor.
      </p>
    </div>
  );
}

function FailedStudents() {
  const navigate = useNavigate();
  const [failedStudents, setFailedStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadFailedStudents = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const data = await fetchFailedStudents();
      setFailedStudents(data);
    } catch (err) {
      setError(err.message || 'Başarısız öğrenciler yüklenemedi.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadFailedStudents();
  }, [loadFailedStudents]);

  const handleViewDetails = (studentId) => {
    navigate(`/students/${studentId}`);
  };

  return (
    <div>
      <PageHeader
        title="Başarısız Öğrenciler"
        subtitle="Genel ortalaması 50'nin altında olan öğrenciler burada listelenir."
      />

      <PageCard
        title="Risk Altındaki Öğrenciler"
        description="Akademik desteğe ihtiyaç duyan öğrencileri takip edin."
      >
        <div className="mb-4 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
          Geçme eşiği: genel ortalama en az 50 olmalıdır.
        </div>

        {error && (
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
                    Genel Ortalama
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Kalınan Ders Sayısı
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Durum
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                    İşlemler
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 bg-white">
                {loading ? (
                  <tr>
                    <td colSpan={6} className="px-4 py-12 text-center">
                      <span className="inline-flex items-center gap-2 text-sm text-slate-500">
                        <span className="h-5 w-5 animate-spin rounded-full border-2 border-slate-200 border-t-indigo-600" />
                        Başarısız öğrenciler yükleniyor...
                      </span>
                    </td>
                  </tr>
                ) : failedStudents.length === 0 && !error ? (
                  <tr>
                    <td colSpan={6}>
                      <EmptyState />
                    </td>
                  </tr>
                ) : (
                  failedStudents.map((student) => (
                    <tr key={student.studentId} className="transition hover:bg-slate-50">
                      <td className="whitespace-nowrap px-4 py-3 text-sm font-medium text-slate-900">
                        {student.studentName}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-sm text-slate-600">
                        {student.department}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-sm font-medium text-rose-600">
                        {Number(student.generalAverage).toFixed(2)}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-sm text-slate-600">
                        {student.failedCourseCount}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3">
                        <span className="inline-flex rounded-lg bg-rose-50 px-2.5 py-1 text-xs font-semibold text-rose-700">
                          BAŞARISIZ
                        </span>
                      </td>
                      <td className="whitespace-nowrap px-4 py-3">
                        <button
                          type="button"
                          onClick={() => handleViewDetails(student.studentId)}
                          className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-indigo-600 transition hover:border-indigo-200 hover:bg-indigo-50"
                        >
                          Detayları Görüntüle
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
    </div>
  );
}

export default FailedStudents;
