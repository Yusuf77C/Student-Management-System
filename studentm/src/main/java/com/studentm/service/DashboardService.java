package com.studentm.service;

import java.util.List;
import java.util.Map;

import com.studentm.dto.DashboardResponseDTO;
import com.studentm.entity.Student;
import com.studentm.entity.StudentCourse;
import com.studentm.repository.CourseRepository;
import com.studentm.repository.StudentCourseRepository;
import com.studentm.repository.StudentRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Slf4j
@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class DashboardService {

	private final StudentRepository studentRepository;
	private final CourseRepository courseRepository;
	private final StudentCourseRepository studentCourseRepository;
	private final StudentGeneralAverageCalculator generalAverageCalculator;

	public DashboardResponseDTO getDashboardStatistics() {
		log.info("Calculating dashboard statistics");

		long totalStudents = studentRepository.count();
		long totalCourses = courseRepository.count();
		log.info("Total students: {}, total courses: {}", totalStudents, totalCourses);

		List<Student> students = studentRepository.findAll();
		Map<Long, List<StudentCourse>> coursesByStudentId = groupCoursesByStudentId();

		int passedStudents = 0;
		int failedStudents = 0;
		double sumOfGeneralAverages = 0.0;

		for (Student student : students) {
			List<StudentCourse> enrolledCourses = coursesByStudentId.getOrDefault(student.getId(), List.of());
			double generalAverage = generalAverageCalculator.calculate(enrolledCourses);
			sumOfGeneralAverages += generalAverage;

			if (generalAverageCalculator.isFailed(generalAverage)) {
				failedStudents++;
			} else {
				passedStudents++;
			}
		}

		double systemAverage = totalStudents == 0 ? 0.0 : sumOfGeneralAverages / totalStudents;
		log.info(
				"Dashboard statistics calculated -> passedStudents: {}, failedStudents: {}, systemAverage: {}",
				passedStudents,
				failedStudents,
				systemAverage);
		log.info(
				"Dashboard calculation summary (sumOfGeneralAverages: {}, totalStudents: {})",
				sumOfGeneralAverages,
				totalStudents);

		return DashboardResponseDTO.builder()
				.totalStudents(totalStudents)
				.totalCourses(totalCourses)
				.passedStudents(passedStudents)
				.failedStudents(failedStudents)
				.systemAverage(systemAverage)
				.build();
	}

	private Map<Long, List<StudentCourse>> groupCoursesByStudentId() {
		Map<Long, List<StudentCourse>> coursesByStudentId = generalAverageCalculator.groupByStudentId(
				studentCourseRepository.findAllWithStudent());
		log.info("Grouped {} student-course record(s) across {} student(s)",
				coursesByStudentId.values().stream().mapToInt(List::size).sum(),
				coursesByStudentId.size());
		return coursesByStudentId;
	}

}
