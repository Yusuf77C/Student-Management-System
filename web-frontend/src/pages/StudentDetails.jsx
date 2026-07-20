import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import PageCard from '../components/PageCard';
import PageHeader from '../components/PageHeader';
import { fetchStudentCoursesByStudentId } from '../services/studentCourseService';
import { fetchStudentById, fetchStudentGeneralAverage } from '../services/studentService';

function CourseStatusBadge({ status }) {
  const isPassed = status === 'PASSED';

  return (
    <span
      className={[
        'inline-flex rounded-lg px-2.5 py-1 text-xs font-semibold',
        isPassed ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700',
      ].join(' ')}
    >
      {isPassed ? 'GEÇTİ' : 'KALDI'}
    </span>
  );
}

function StatItem({ label, value, highlight }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
      <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">{label}</p>
      <p
        className={[
          'mt-2 text-lg font-bold',
          highlight === 'success'
            ? 'text-emerald-700'
            : highlight === 'danger'
              ? 'text-rose-700'
              : 'text-slate-900',
        ].join(' ')}
      >
        {value}
      </p>
    </div>
  );
}

function StudentDetails() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [student, setStudent] = useState(null);
  const [averageData, setAverageData] = useState(null);
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let isMounted = true;

    async function loadStudentDetails() {
      setLoading(true);
      setError(null);

      try {
        const [studentData, generalAverageData, enrolledCourses] = await Promise.all([
          fetchStudentById(id),
          fetchStudentGeneralAverage(id),
          fetchStudentCoursesByStudentId(id),
        ]);

        if (isMounted) {
          setStudent(studentData);
          setAverageData(generalAverageData);
          setCourses(enrolledCourses);
        }
      } catch (err) {
        if (isMounted) {
          setError(err.message || 'Öğrenci detayları yüklenemedi.');
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    loadStudentDetails();

    return () => {
      isMounted = false;
    };
  }, [id]);

  const passedCourses = courses.filter((course) => course.status === 'PASSED').length;
  const failedCourses = courses.filter((course) => course.status === 'FAILED').length;

  return (
    <div>
      <PageHeader
        title="Öğrenci Detayı"
        subtitle="Seçili öğrenciye ait ayrıntılı bilgileri görüntüleyin."
      />

      <button
        type="button"
        onClick={() => navigate('/students')}
        className="mb-6 inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
      >
        ← Öğrencilere Geri Dön
      </button>

      {error && (
        <div className="mb-6 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {error}
        </div>
      )}

      {loading ? (
        <div className="flex h-64 items-center justify-center rounded-2xl border border-slate-200 bg-white shadow-sm">
          <span className="inline-flex items-center gap-2 text-sm text-slate-500">
            <span className="h-5 w-5 animate-spin rounded-full border-2 border-slate-200 border-t-indigo-600" />
            Öğrenci detayları yükleniyor...
          </span>
        </div>
      ) : (
        student && (
          <>
            <div className="mb-6 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
              <div className="bg-gradient-to-r from-indigo-600 to-indigo-500 px-6 py-8 sm:px-8">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                  <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-white/20 text-2xl font-bold text-white backdrop-blur-sm">
                    {student.name?.charAt(0)?.toUpperCase() || 'Ö'}
                  </div>
                  <div>
                    <h2 className="text-2xl font-bold text-white">{student.name}</h2>
                    <p className="mt-1 text-sm text-indigo-100">{student.email}</p>
                    <p className="mt-1 text-sm text-indigo-100">{student.department}</p>
                  </div>
                </div>
              </div>

              <div className="grid gap-4 p-6 sm:grid-cols-2 lg:grid-cols-4">
                <StatItem
                  label="Genel Ortalama"
                  value={Number(averageData?.generalAverage ?? 0).toFixed(2)}
                />
                <StatItem label="Toplam Ders" value={averageData?.totalCourses ?? 0} />
                <StatItem label="Geçilen Ders" value={passedCourses} highlight="success" />
                <StatItem label="Kalınan Ders" value={failedCourses} highlight="danger" />
              </div>
            </div>

            <PageCard
              title="Kayıtlı Dersler"
              description="Bu öğrenciye atanmış tüm dersler, sınav notları ve sonuçları."
            >
              {courses.length === 0 ? (
                <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50 px-4 py-12 text-center">
                  <p className="text-sm font-medium text-slate-600">Kayıtlı ders yok</p>
                  <p className="mt-1 text-xs text-slate-500">
                    Bu öğrenciye henüz herhangi bir ders atanmamış.
                  </p>
                </div>
              ) : (
                <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                  {courses.map((course, index) => (
                    <div
                      key={`${course.courseName}-${index}`}
                      className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:shadow-md"
                    >
                      <div className="mb-4 flex items-start justify-between gap-3">
                        <h3 className="text-base font-semibold text-slate-900">{course.courseName}</h3>
                        <CourseStatusBadge status={course.status} />
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        <div className="rounded-lg bg-slate-50 p-3">
                          <p className="text-xs font-medium text-slate-500">Vize</p>
                          <p className="mt-1 text-sm font-semibold text-slate-900">
                            {course.midtermScore}
                          </p>
                        </div>
                        <div className="rounded-lg bg-slate-50 p-3">
                          <p className="text-xs font-medium text-slate-500">Final</p>
                          <p className="mt-1 text-sm font-semibold text-slate-900">
                            {course.finalScore}
                          </p>
                        </div>
                      </div>

                      <div className="mt-3 rounded-lg border border-slate-200 bg-slate-50 p-3">
                        <p className="text-xs font-medium text-slate-500">Ortalama</p>
                        <p className="mt-1 text-lg font-bold text-indigo-700">
                          {Number(course.average).toFixed(2)}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </PageCard>
          </>
        )
      )}
    </div>
  );
}

export default StudentDetails;
