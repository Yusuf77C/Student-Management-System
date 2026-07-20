import { useEffect, useState } from 'react';

const emptyForm = {
  studentId: '',
  courseId: '',
  midtermScore: '',
  finalScore: '',
};

function StudentCourseModal({
  isOpen,
  mode,
  initialData,
  students,
  courses,
  saving,
  defaultStudentId,
  onClose,
  onSave,
}) {
  const [form, setForm] = useState(emptyForm);

  useEffect(() => {
    if (isOpen) {
      if (mode === 'edit' && initialData) {
        setForm({
          studentId: String(initialData.studentId ?? ''),
          courseId: String(initialData.courseId ?? ''),
          midtermScore: String(initialData.midtermScore ?? ''),
          finalScore: String(initialData.finalScore ?? ''),
        });
      } else {
        setForm({
          ...emptyForm,
          studentId: defaultStudentId ? String(defaultStudentId) : '',
        });
      }
    }
  }, [isOpen, mode, initialData, defaultStudentId]);

  if (!isOpen) {
    return null;
  }

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    onSave({
      studentId: Number(form.studentId),
      courseId: Number(form.courseId),
      midtermScore: Number(form.midtermScore),
      finalScore: Number(form.finalScore),
    });
  };

  const inputClass =
    'w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm text-slate-900 outline-none transition focus:border-indigo-300 focus:ring-2 focus:ring-indigo-100 disabled:bg-slate-50 disabled:text-slate-500';

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
      <button
        type="button"
        aria-label="Modalı kapat"
        className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm"
        onClick={onClose}
      />

      <div className="relative max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
        <div className="mb-6">
          <h2 className="text-xl font-semibold text-slate-900">
            {mode === 'edit' ? 'Notları Düzenle' : 'Ders Ata'}
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            {mode === 'edit'
              ? 'Vize ve final sınav notlarını güncelleyin.'
              : 'Öğrenciye ders atayın ve sınav notlarını girin.'}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="studentId" className="mb-1.5 block text-sm font-medium text-slate-700">
              Öğrenci
            </label>
            <select
              id="studentId"
              name="studentId"
              required
              disabled={mode === 'edit' || Boolean(defaultStudentId)}
              value={form.studentId}
              onChange={handleChange}
              className={inputClass}
            >
              <option value="">Öğrenci seçin</option>
              {students.map((student) => (
                <option key={student.id} value={student.id}>
                  {student.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="courseId" className="mb-1.5 block text-sm font-medium text-slate-700">
              Ders
            </label>
            <select
              id="courseId"
              name="courseId"
              required
              disabled={mode === 'edit'}
              value={form.courseId}
              onChange={handleChange}
              className={inputClass}
            >
              <option value="">Ders seçin</option>
              {courses.map((course) => (
                <option key={course.id} value={course.id}>
                  {course.courseName}
                </option>
              ))}
            </select>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="midtermScore" className="mb-1.5 block text-sm font-medium text-slate-700">
                Vize Notu
              </label>
              <input
                id="midtermScore"
                name="midtermScore"
                type="number"
                min="0"
                max="100"
                required
                value={form.midtermScore}
                onChange={handleChange}
                className={inputClass}
                placeholder="0-100"
              />
            </div>

            <div>
              <label htmlFor="finalScore" className="mb-1.5 block text-sm font-medium text-slate-700">
                Final Notu
              </label>
              <input
                id="finalScore"
                name="finalScore"
                type="number"
                min="0"
                max="100"
                required
                value={form.finalScore}
                onChange={handleChange}
                className={inputClass}
                placeholder="0-100"
              />
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              disabled={saving}
              className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
            >
              İptal
            </button>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-indigo-700 disabled:opacity-50"
            >
              {saving && (
                <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
              )}
              Kaydet
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default StudentCourseModal;
