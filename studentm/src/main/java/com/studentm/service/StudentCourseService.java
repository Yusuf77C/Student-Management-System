package com.studentm.service;

import java.util.List;

import com.studentm.dto.StudentCourseRequestDTO;
import com.studentm.dto.StudentCourseResponseDTO;
import com.studentm.dto.StudentCoursesByStudentResponseDTO;
import com.studentm.entity.Course;
import com.studentm.entity.Student;
import com.studentm.entity.StudentCourse;
import com.studentm.enums.StudentCourseStatus;
import com.studentm.exception.DuplicateStudentCourseException;
import com.studentm.exception.ResourceNotFoundException;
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
public class StudentCourseService {

	private static final double MIDTERM_WEIGHT = 0.4;
	private static final double FINAL_WEIGHT = 0.6;
	private static final double PASSING_AVERAGE = 50.0;

	private final StudentCourseRepository studentCourseRepository;
	private final StudentRepository studentRepository;
	private final CourseRepository courseRepository;

	@Transactional
	public StudentCourseResponseDTO assignCourseToStudent(StudentCourseRequestDTO requestDTO) {
		log.info("Assigning course {} to student {}", requestDTO.getCourseId(), requestDTO.getStudentId());
		Student student = findStudentOrThrow(requestDTO.getStudentId());
		Course course = findCourseOrThrow(requestDTO.getCourseId());
		if (studentCourseRepository.existsByStudentIdAndCourseId(
				requestDTO.getStudentId(),
				requestDTO.getCourseId())) {
			throw new DuplicateStudentCourseException(
					"Student already enrolled in course with id: " + requestDTO.getCourseId());
		}
		StudentCourse studentCourse = StudentCourse.builder()
				.student(student)
				.course(course)
				.build();
		applyExamScores(studentCourse, requestDTO.getMidtermScore(), requestDTO.getFinalScore());
		StudentCourse saved = studentCourseRepository.save(studentCourse);
		log.info("Course assigned successfully with student-course id: {}", saved.getId());
		return toResponseDTO(saved);
	}

	public List<StudentCourseResponseDTO> getAllStudentCourses() {
		log.info("Fetching all student-course records");
		List<StudentCourseResponseDTO> records = studentCourseRepository.findAll()
				.stream()
				.map(this::toResponseDTO)
				.toList();
		log.info("Fetched {} student-course records successfully", records.size());
		return records;
	}

	public List<StudentCoursesByStudentResponseDTO> getCoursesAndScoresByStudentId(Long studentId) {
		log.info("Fetching courses and exam scores for student id: {}", studentId);
		Student student = findStudentOrThrow(studentId);
		List<StudentCoursesByStudentResponseDTO> records = studentCourseRepository.findAllByStudentId(studentId)
				.stream()
				.map(sc -> toCoursesByStudentResponseDTO(sc, student))
				.toList();
		log.info("Found {} course(s) for student id: {} ({})", records.size(), studentId, student.getName());
		return records;
	}

	@Transactional
	public StudentCourseResponseDTO updateScores(Long id, StudentCourseRequestDTO requestDTO) {
		log.info("Updating exam scores for student-course record with id: {}", id);
		StudentCourse studentCourse = findStudentCourseOrThrow(id);
		applyExamScores(studentCourse, requestDTO.getMidtermScore(), requestDTO.getFinalScore());
		StudentCourse updated = studentCourseRepository.save(studentCourse);
		log.info("Exam scores updated successfully for student-course id: {}", updated.getId());
		return toResponseDTO(updated);
	}

	@Transactional
	public void deleteStudentCourse(Long id) {
		log.info("Deleting student-course record with id: {}", id);
		StudentCourse studentCourse = findStudentCourseOrThrow(id);
		studentCourseRepository.delete(studentCourse);
		log.info("Student-course record deleted successfully with id: {}", id);
	}

	private void applyExamScores(StudentCourse studentCourse, Integer midtermScore, Integer finalScore) {
		studentCourse.setMidtermScore(midtermScore);
		studentCourse.setFinalScore(finalScore);
		double average = calculateAverage(midtermScore, finalScore);
		studentCourse.setAverage(average);
		studentCourse.setStatus(determineStatus(average));
	}

	private double calculateAverage(Integer midtermScore, Integer finalScore) {
		double average = (midtermScore * MIDTERM_WEIGHT) + (finalScore * FINAL_WEIGHT);
		log.info(
				"Calculated average: {} (midtermScore: {}, finalScore: {}, weights: {} / {})",
				average,
				midtermScore,
				finalScore,
				MIDTERM_WEIGHT,
				FINAL_WEIGHT);
		return average;
	}

	private StudentCourseStatus determineStatus(double average) {
		return average >= PASSING_AVERAGE ? StudentCourseStatus.PASSED : StudentCourseStatus.FAILED;
	}

	private Student findStudentOrThrow(Long studentId) {
		return studentRepository.findById(studentId)
				.orElseThrow(() -> new ResourceNotFoundException("Student not found with id: " + studentId));
	}

	private Course findCourseOrThrow(Long courseId) {
		return courseRepository.findById(courseId)
				.orElseThrow(() -> new ResourceNotFoundException("Course not found with id: " + courseId));
	}

	private StudentCourse findStudentCourseOrThrow(Long id) {
		return studentCourseRepository.findById(id)
				.orElseThrow(() -> new ResourceNotFoundException("Student-course record not found with id: " + id));
	}

	private StudentCourseResponseDTO toResponseDTO(StudentCourse studentCourse) {
		return StudentCourseResponseDTO.builder()
				.id(studentCourse.getId())
				.studentId(studentCourse.getStudent().getId())
				.studentName(studentCourse.getStudent().getName())
				.courseId(studentCourse.getCourse().getId())
				.courseName(studentCourse.getCourse().getCourseName())
				.midtermScore(studentCourse.getMidtermScore())
				.finalScore(studentCourse.getFinalScore())
				.average(studentCourse.getAverage())
				.status(studentCourse.getStatus())
				.build();
	}

	private StudentCoursesByStudentResponseDTO toCoursesByStudentResponseDTO(
			StudentCourse studentCourse,
			Student student) {
		return StudentCoursesByStudentResponseDTO.builder()
				.studentId(student.getId())
				.studentName(student.getName())
				.courseName(studentCourse.getCourse().getCourseName())
				.midtermScore(studentCourse.getMidtermScore())
				.finalScore(studentCourse.getFinalScore())
				.average(studentCourse.getAverage())
				.status(studentCourse.getStatus())
				.build();
	}

}
