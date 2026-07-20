import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import PageCard from '../components/PageCard';
import PageHeader from '../components/PageHeader';
import { fetchFullDashboardData } from '../services/dashboardService';

const statConfig = [
  { key: 'totalStudents', label: 'Toplam Öğrenci', tone: 'neutral' },
  { key: 'totalCourses', label: 'Toplam Ders', tone: 'neutral' },
  { key: 'passedStudents', label: 'Geçen Öğrenciler', tone: 'success' },
  { key: 'failedStudents', label: 'Başarısız Öğrenciler', tone: 'danger' },
];

const quickActions = [
  {
    label: 'Öğrenci Ekle',
    path: '/students',
    state: { openAddModal: true },
  },
  {
    label: 'Ders Ekle',
    path: '/courses',
    state: { openAddModal: true },
  },
  {
    label: 'Ders Ata',
    path: '/student-courses',
    state: { openAddModal: true },
  },
  {
    label: 'Başarısız Öğrencileri Görüntüle',
    path: '/failed-students',
  },
];

function LoadingSpinner({ label }) {
  return (
    <span className="inline-flex items-center gap-2 text-sm text-slate-500">
      <span className="h-5 w-5 animate-spin rounded-full border-2 border-slate-200 border-t-indigo-600" />
      {label}
    </span>
  );
}

function StatValue({ tone, children, loading }) {
  if (loading) {
    return (
      <span className="inline-flex items-center gap-2 text-base font-medium text-slate-400">
        <span className="h-5 w-5 animate-spin rounded-full border-2 border-slate-200 border-t-indigo-600" />
        Yükleniyor
      </span>
    );
  }

  const toneClass =
    tone === 'success'
      ? 'bg-emerald-50 text-emerald-700'
      : tone === 'danger'
        ? 'bg-rose-50 text-rose-700'
        : 'bg-slate-50 text-slate-900';

  return (
    <span className={`inline-flex rounded-lg px-3 py-1 text-2xl font-bold ${toneClass}`}>
      {children}
    </span>
  );
}

function EmptyHint({ text }) {
  return (
    <p className="rounded-xl border border-dashed border-slate-200 bg-slate-50 px-4 py-8 text-center text-sm text-slate-500">
      {text}
    </p>
  );
}

function Dashboard() {
  const navigate = useNavigate();
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let isMounted = true;

    async function loadDashboard() {
      setLoading(true);
      setError(null);

      try {
        const data = await fetchFullDashboardData();
        if (isMounted) {
          setDashboardData(data);
        }
      } catch (err) {
        if (isMounted) {
          setError(err.message || 'Ana sayfa istatistikleri yüklenemedi.');
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    loadDashboard();

    return () => {
      isMounted = false;
    };
  }, []);

  const statistics = dashboardData?.statistics;

  const getStatValue = (key) => {
    if (loading || error || !statistics) return '—';
    return statistics[key];
  };

  const successRateDisplay = loading || !dashboardData
    ? 0
    : Number(dashboardData.successRate).toFixed(1);

  return (
    <div>
      <PageHeader
        title="Ana Sayfa"
        subtitle="Sistem istatistikleri ve akademik performans özetine genel bakış."
      />

      {error && (
        <div className="mb-6 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {error}
        </div>
      )}

      <div className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {statConfig.map((stat) => (
          <div
            key={stat.key}
            className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
          >
            <p className="text-sm font-medium text-slate-500">{stat.label}</p>
            <p className="mt-3">
              <StatValue tone={stat.tone} loading={loading}>
                {getStatValue(stat.key)}
              </StatValue>
            </p>
          </div>
        ))}
      </div>

      <div className="mb-6 grid gap-6 lg:grid-cols-3">
        <PageCard
          title="Sistem Ortalaması"
          description="Tüm öğrencilerin genel akademik performans ortalaması."
        >
          <div className="flex h-36 items-center justify-center rounded-xl border border-slate-200 bg-slate-50">
            {loading ? (
              <LoadingSpinner label="Sistem ortalaması yükleniyor..." />
            ) : (
              <p className="text-4xl font-bold text-indigo-700">
                {error || !statistics ? '—' : Number(statistics.systemAverage).toFixed(2)}
              </p>
            )}
          </div>
        </PageCard>

        <PageCard
          title="Başarı Oranı"
          description="Geçen öğrencilerin toplam öğrenci sayısına oranı."
        >
          <div className="flex h-36 flex-col justify-center rounded-xl border border-slate-200 bg-slate-50 px-5">
            {loading ? (
              <LoadingSpinner label="Başarı oranı hesaplanıyor..." />
            ) : (
              <>
                <div className="mb-3 flex items-end justify-between">
                  <p className="text-3xl font-bold text-indigo-700">%{successRateDisplay}</p>
                  <p className="text-xs text-slate-500">
                    {statistics?.passedStudents ?? 0} / {statistics?.totalStudents ?? 0} öğrenci
                  </p>
                </div>
                <div className="h-2.5 overflow-hidden rounded-full bg-slate-200">
                  <div
                    className="h-full rounded-full bg-indigo-600 transition-all duration-500"
                    style={{ width: `${Math.min(dashboardData?.successRate ?? 0, 100)}%` }}
                  />
                </div>
              </>
            )}
          </div>
        </PageCard>

        <PageCard
          title="Hızlı İşlemler"
          description="Sık kullanılan yönetim işlemleri."
        >
          <div className="grid gap-3 sm:grid-cols-2">
            {quickActions.map((action) => (
              <button
                key={action.label}
                type="button"
                onClick={() => navigate(action.path, action.state ? { state: action.state } : undefined)}
                className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-left text-sm font-medium text-slate-700 transition hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-700"
              >
                {action.label}
              </button>
            ))}
          </div>
        </PageCard>
      </div>

      <div className="mb-6 grid gap-6 lg:grid-cols-2">
        <PageCard
          title="En Başarılı Öğrenci"
          description="En yüksek genel ortalamaya sahip öğrenci."
        >
          {loading ? (
            <div className="flex h-32 items-center justify-center">
              <LoadingSpinner label="Veriler yükleniyor..." />
            </div>
          ) : dashboardData?.topStudent ? (
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-5">
              <p className="text-lg font-semibold text-slate-900">
                {dashboardData.topStudent.studentName}
              </p>
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                <div>
                  <p className="text-xs font-medium uppercase tracking-wide text-slate-500">Bölüm</p>
                  <p className="mt-1 text-sm text-slate-700">{dashboardData.topStudent.department}</p>
                </div>
                <div>
                  <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
                    Genel Ortalama
                  </p>
                  <p className="mt-1 text-sm font-semibold text-emerald-700">
                    {Number(dashboardData.topStudent.generalAverage).toFixed(2)}
                  </p>
                </div>
              </div>
            </div>
          ) : (
            <EmptyHint text="Henüz öğrenci kaydı bulunmuyor." />
          )}
        </PageCard>

        <PageCard
          title="En Başarılı Ders"
          description="Kayıtlı öğrenciler arasında en yüksek ortalamaya sahip ders."
        >
          {loading ? (
            <div className="flex h-32 items-center justify-center">
              <LoadingSpinner label="Veriler yükleniyor..." />
            </div>
          ) : dashboardData?.topCourse ? (
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-5">
              <p className="text-lg font-semibold text-slate-900">
                {dashboardData.topCourse.courseName}
              </p>
              <div className="mt-4">
                <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
                  Ortalama Puan
                </p>
                <p className="mt-1 text-2xl font-bold text-emerald-700">
                  {Number(dashboardData.topCourse.averageScore).toFixed(2)}
                </p>
              </div>
            </div>
          ) : (
            <EmptyHint text="Henüz ders ataması bulunmuyor." />
          )}
        </PageCard>
      </div>

      <PageCard
        title="Son İşlemler"
        description="En son oluşturulan öğrenci kayıtları ve ders atamaları."
      >
        {loading ? (
          <div className="flex h-32 items-center justify-center">
            <LoadingSpinner label="Son işlemler yükleniyor..." />
          </div>
        ) : dashboardData?.recentActivities?.length > 0 ? (
          <ul className="divide-y divide-slate-200 rounded-xl border border-slate-200 bg-white">
            {dashboardData.recentActivities.map((activity) => (
              <li
                key={activity.id}
                className="flex items-start gap-3 px-4 py-3 transition hover:bg-slate-50"
              >
                <span
                  className={[
                    'mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-xs font-semibold',
                    activity.type === 'student'
                      ? 'bg-indigo-50 text-indigo-700'
                      : 'bg-slate-100 text-slate-600',
                  ].join(' ')}
                >
                  {activity.type === 'student' ? 'Ö' : 'D'}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-slate-900">{activity.title}</p>
                  <p className="mt-0.5 text-xs text-slate-500">{activity.description}</p>
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <EmptyHint text="Henüz işlem kaydı bulunmuyor." />
        )}
      </PageCard>
    </div>
  );
}

export default Dashboard;
