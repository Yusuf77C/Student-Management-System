export function groupStudentCoursesByStudent(students, records) {
  const studentMap = Object.fromEntries(students.map((student) => [student.id, student]));
  const groups = {};

  records.forEach((record) => {
    if (!groups[record.studentId]) {
      const student = studentMap[record.studentId];
      groups[record.studentId] = {
        studentId: record.studentId,
        studentName: record.studentName,
        department: student?.department ?? '—',
        courses: [],
      };
    }
    groups[record.studentId].courses.push(record);
  });

  return Object.values(groups)
    .map((group) => {
      const generalAverage =
        group.courses.length === 0
          ? 0
          : group.courses.reduce((sum, course) => sum + course.average, 0) / group.courses.length;

      return {
        ...group,
        courseCount: group.courses.length,
        generalAverage,
      };
    })
    .sort((a, b) => a.studentName.localeCompare(b.studentName, 'tr'));
}

export function findStudentGroup(groups, studentId) {
  return groups.find((group) => group.studentId === studentId) ?? null;
}
