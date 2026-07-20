function CourseStatusBadge({ status }) {
  const isPassed = status === 'PASSED';

  return (
    <span
      className={[
        'inline-flex rounded-lg px-2.5 py-1 text-xs font-semibold',
        isPassed ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700',
      ].join(' ')}
    >
      {isPassed ? 'Geçti' : 'Kaldı'}
    </span>
  );
}

function StudentCoursesDetailModal({
  isOpen,
  studentGroup,
  onClose,
  onEditCourse,
  onDeleteCourse,
  onAssignCourse,
}) {
  if (!isOpen || !studentGroup) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <button
        type="button"
        aria-label="Modalı kapat"
        className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm"
        onClick={onClose}
      />

      <div className="relative flex max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl">
        <div className="border-b border-slate-200 px-6 py-5">
          <h2 className="text-xl font-semibold text-slate-900">Öğrenci Ders Detayları</h2>
          <p className="mt-1 text-sm text-slate-500">
            Öğrenciye ait tüm ders kayıtlarını görüntüleyin ve yönetin.
          </p>
        </div>

        <div className="overflow-y-auto px-6 py-5">
          <div className="mb-6 rounded-xl border border-slate-200 bg-slate-50 p-5">
            <h3 className="text-sm font-semibold uppercase tracking-wide text-slate-500">
              Öğrenci Bilgileri
            </h3>
            <div className="mt-4 grid gap-4 sm:grid-cols-3">
              <div>
                <p className="text-xs font-medium text-slate-500">Ad</p>
                <p className="mt-1 text-sm font-semibold text-slate-900">{studentGroup.studentName}</p>
              </div>
              <div>
                <p className="text-xs font-medium text-slate-500">Bölüm</p>
                <p className="mt-1 text-sm font-semibold text-slate-900">{studentGroup.department}</p>
              </div>
              <div>
                <p className="text-xs font-medium text-slate-500">Genel Ortalama</p>
                <p className="mt-1 text-sm font-semibold text-indigo-700">
                  {Number(studentGroup.generalAverage).toFixed(2)}
                </p>
              </div>
            </div>
          </div>

          <div>
            <h3 className="mb-4 text-sm font-semibold uppercase tracking-wide text-slate-500">
              Ders Listesi
            </h3>

            {studentGroup.courses.length === 0 ? (
              <p className="rounded-xl border border-dashed border-slate-200 bg-slate-50 px-4 py-8 text-center text-sm text-slate-500">
                Bu öğrenciye henüz ders atanmamış.
              </p>
            ) : (
              <div className="overflow-hidden rounded-xl border border-slate-200">
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-slate-200">
                    <thead className="bg-slate-50">
                      <tr>
                        <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                          Ders Adı
                        </th>
                        <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                          Vize
                        </th>
                        <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                          Final
                        </th>
                        <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                          Ortalama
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
                      {studentGroup.courses.map((course) => (
                        <tr key={course.id} className="hover:bg-slate-50">
                          <td className="whitespace-nowrap px-4 py-3 text-sm font-medium text-slate-900">
                            {course.courseName}
                          </td>
                          <td className="whitespace-nowrap px-4 py-3 text-sm text-slate-600">
                            {course.midtermScore}
                          </td>
                          <td className="whitespace-nowrap px-4 py-3 text-sm text-slate-600">
                            {course.finalScore}
                          </td>
                          <td className="whitespace-nowrap px-4 py-3 text-sm font-medium text-slate-900">
                            {Number(course.average).toFixed(2)}
                          </td>
                          <td className="whitespace-nowrap px-4 py-3">
                            <CourseStatusBadge status={course.status} />
                          </td>
                          <td className="whitespace-nowrap px-4 py-3">
                            <div className="flex flex-wrap gap-2">
                              <button
                                type="button"
                                onClick={() => onEditCourse(course)}
                                className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-700"
                              >
                                Düzenle
                              </button>
                              <button
                                type="button"
                                onClick={() => onDeleteCourse(course)}
                                className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-rose-600 transition hover:border-rose-200 hover:bg-rose-50"
                              >
                                Sil
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="border-t border-slate-200 bg-white px-6 py-4">
          <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-between">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
            >
              Kapat
            </button>
            <button
              type="button"
              onClick={() => onAssignCourse(studentGroup.studentId)}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-indigo-700"
            >
              ➕ Ders Ata
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default StudentCoursesDetailModal;
