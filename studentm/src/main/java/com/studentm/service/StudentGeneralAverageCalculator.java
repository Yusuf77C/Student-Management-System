package com.studentm.service;

import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

import com.studentm.entity.StudentCourse;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Component;

@Slf4j
@Component
public class StudentGeneralAverageCalculator {

	public static final double PASSING_GENERAL_AVERAGE = 50.0;

	public double calculate(List<StudentCourse> enrolledCourses, Long studentId) {
		int totalCourses = enrolledCourses.size();
		if (totalCourses == 0) {
			log.info("No enrolled courses found for student id: {}, general average set to 0", studentId);
			return 0.0;
		}
		double sumOfCourseAverages = enrolledCourses.stream()
				.mapToDouble(StudentCourse::getAverage)
				.sum();
		double generalAverage = sumOfCourseAverages / totalCourses;
		log.info(
				"General average calculated for student id: {} -> {} (sumOfCourseAverages: {}, totalCourses: {})",
				studentId,
				generalAverage,
				sumOfCourseAverages,
				totalCourses);
		return generalAverage;
	}

	public double calculate(List<StudentCourse> enrolledCourses) {
		int totalCourses = enrolledCourses.size();
		if (totalCourses == 0) {
			return 0.0;
		}
		double sumOfCourseAverages = enrolledCourses.stream()
				.mapToDouble(StudentCourse::getAverage)
				.sum();
		return sumOfCourseAverages / totalCourses;
	}

	public boolean isFailed(double generalAverage) {
		return generalAverage < PASSING_GENERAL_AVERAGE;
	}

	public Map<Long, List<StudentCourse>> groupByStudentId(List<StudentCourse> studentCourses) {
		return studentCourses.stream()
				.collect(Collectors.groupingBy(sc -> sc.getStudent().getId()));
	}

}
