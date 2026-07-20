package com.studentm.service;

import java.util.List;
import java.util.Map;

import com.studentm.dto.FailedStudentResponseDTO;
import com.studentm.dto.StudentGeneralAverageResponseDTO;
import com.studentm.dto.StudentRequestDTO;
import com.studentm.dto.StudentResponseDTO;
import com.studentm.entity.Student;
import com.studentm.entity.StudentCourse;
import com.studentm.exception.DuplicateEmailException;
import com.studentm.exception.ResourceNotFoundException;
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
public class StudentService {

	private final StudentRepository studentRepository;
	private final StudentCourseRepository studentCourseRepository;
	private final StudentGeneralAverageCalculator generalAverageCalculator;

	@Transactional
	public StudentResponseDTO createStudent(StudentRequestDTO requestDTO) {
		log.info("Creating new student: {}", requestDTO.getName());
		if (studentRepository.existsByEmail(requestDTO.getEmail())) {
			throw new DuplicateEmailException("Email already exists: " + requestDTO.getEmail());
		}
		Student student = toEntity(requestDTO);
		Student savedStudent = studentRepository.save(student);
		log.info("Student created successfully with id: {}", savedStudent.getId());
		return toResponseDTO(savedStudent);
	}

	public List<StudentResponseDTO> getAllStudents() {
		log.info("Fetching all students");
		List<StudentResponseDTO> students = studentRepository.findAll()
				.stream()
				.map(this::toResponseDTO)
				.toList();
		log.info("Fetched {} students successfully", students.size());
		return students;
	}

	public List<FailedStudentResponseDTO> getFailedStudents() {
		log.info("Fetching failed students (general average < {})", StudentGeneralAverageCalculator.PASSING_GENERAL_AVERAGE);
		Map<Long, List<StudentCourse>> coursesByStudentId = generalAverageCalculator.groupByStudentId(
				studentCourseRepository.findAllWithStudent());
		List<FailedStudentResponseDTO> failedStudents = studentRepository.findAll()
				.stream()
				.map(student -> {
					List<StudentCourse> enrolledCourses = coursesByStudentId.getOrDefault(student.getId(), List.of());
					double generalAverage = generalAverageCalculator.calculate(enrolledCourses);
					return Map.entry(student, generalAverage);
				})
				.filter(entry -> generalAverageCalculator.isFailed(entry.getValue()))
				.peek(entry -> log.info(
						"Failed student -> id: {}, name: {}, generalAverage: {}",
						entry.getKey().getId(),
						entry.getKey().getName(),
						entry.getValue()))
				.map(entry -> toFailedStudentResponseDTO(entry.getKey(), entry.getValue()))
				.toList();
		log.info("Found {} failed student(s)", failedStudents.size());
		return failedStudents;
	}

	public StudentResponseDTO getStudentById(Long id) {
		log.info("Fetching student with id: {}", id);
		Student student = findStudentOrThrow(id);
		log.info("Student fetched successfully with id: {}", id);
		return toResponseDTO(student);
	}

	public StudentGeneralAverageResponseDTO getGeneralAverage(Long studentId) {
		log.info("Calculating general average for student id: {}", studentId);
		Student student = findStudentOrThrow(studentId);
		List<StudentCourse> enrolledCourses = studentCourseRepository.findAllByStudentId(studentId);
		int totalCourses = enrolledCourses.size();
		double generalAverage = generalAverageCalculator.calculate(enrolledCourses, studentId);
		log.info(
				"General average for student id: {} ({}) -> {} across {} course(s)",
				studentId,
				student.getName(),
				generalAverage,
				totalCourses);
		return toGeneralAverageResponseDTO(student, generalAverage, totalCourses);
	}

	@Transactional
	public StudentResponseDTO updateStudent(Long id, StudentRequestDTO requestDTO) {
		log.info("Updating student with id: {}", id);
		Student student = findStudentOrThrow(id);
		if (studentRepository.existsByEmailAndIdNot(requestDTO.getEmail(), id)) {
			throw new DuplicateEmailException("Email already exists: " + requestDTO.getEmail());
		}
		updateEntityFromDto(requestDTO, student);
		Student updatedStudent = studentRepository.save(student);
		log.info("Student updated successfully with id: {}", updatedStudent.getId());
		return toResponseDTO(updatedStudent);
	}

	@Transactional
	public void deleteStudent(Long id) {
		log.info("Deleting student with id: {}", id);
		Student student = findStudentOrThrow(id);
		studentRepository.delete(student);
		log.info("Student deleted successfully with id: {}", id);
	}

	private Student findStudentOrThrow(Long id) {
		return studentRepository.findById(id)
				.orElseThrow(() -> new ResourceNotFoundException("Student not found with id: " + id));
	}

	private FailedStudentResponseDTO toFailedStudentResponseDTO(Student student, double generalAverage) {
		return FailedStudentResponseDTO.builder()
				.studentId(student.getId())
				.studentName(student.getName())
				.generalAverage(generalAverage)
				.build();
	}

	private StudentGeneralAverageResponseDTO toGeneralAverageResponseDTO(
			Student student,
			double generalAverage,
			int totalCourses) {
		return StudentGeneralAverageResponseDTO.builder()
				.studentId(student.getId())
				.studentName(student.getName())
				.generalAverage(generalAverage)
				.totalCourses(totalCourses)
				.build();
	}

	private Student toEntity(StudentRequestDTO requestDTO) {
		return Student.builder()
				.name(requestDTO.getName())
				.email(requestDTO.getEmail())
				.department(requestDTO.getDepartment())
				.build();
	}

	private StudentResponseDTO toResponseDTO(Student student) {
		return StudentResponseDTO.builder()
				.id(student.getId())
				.name(student.getName())
				.email(student.getEmail())
				.department(student.getDepartment())
				.build();
	}

	private void updateEntityFromDto(StudentRequestDTO requestDTO, Student student) {
		student.setName(requestDTO.getName());
		student.setEmail(requestDTO.getEmail());
		student.setDepartment(requestDTO.getDepartment());
	}

}
