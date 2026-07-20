package com.studentm.service;

import java.util.List;

import com.studentm.dto.CourseRequestDTO;
import com.studentm.dto.CourseResponseDTO;
import com.studentm.entity.Course;
import com.studentm.exception.ResourceNotFoundException;
import com.studentm.repository.CourseRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Slf4j
@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class CourseService {

	private final CourseRepository courseRepository;

	@Transactional
	public CourseResponseDTO createCourse(CourseRequestDTO requestDTO) {
		log.info("Creating new course: {}", requestDTO.getCourseName());
		Course course = toEntity(requestDTO);
		Course savedCourse = courseRepository.save(course);
		log.info("Course created successfully with id: {}", savedCourse.getId());
		return toResponseDTO(savedCourse);
	}

	public List<CourseResponseDTO> getAllCourses() {
		log.info("Fetching all courses");
		List<CourseResponseDTO> courses = courseRepository.findAll()
				.stream()
				.map(this::toResponseDTO)
				.toList();
		log.info("Fetched {} courses successfully", courses.size());
		return courses;
	}

	public CourseResponseDTO getCourseById(Long id) {
		log.info("Fetching course with id: {}", id);
		Course course = findCourseOrThrow(id);
		log.info("Course fetched successfully with id: {}", id);
		return toResponseDTO(course);
	}

	@Transactional
	public CourseResponseDTO updateCourse(Long id, CourseRequestDTO requestDTO) {
		log.info("Updating course with id: {}", id);
		Course course = findCourseOrThrow(id);
		updateEntityFromDto(requestDTO, course);
		Course updatedCourse = courseRepository.save(course);
		log.info("Course updated successfully with id: {}", updatedCourse.getId());
		return toResponseDTO(updatedCourse);
	}

	@Transactional
	public void deleteCourse(Long id) {
		log.info("Deleting course with id: {}", id);
		Course course = findCourseOrThrow(id);
		courseRepository.delete(course);
		log.info("Course deleted successfully with id: {}", id);
	}

	private Course findCourseOrThrow(Long id) {
		return courseRepository.findById(id)
				.orElseThrow(() -> new ResourceNotFoundException("Course not found with id: " + id));
	}

	private Course toEntity(CourseRequestDTO requestDTO) {
		return Course.builder()
				.courseName(requestDTO.getCourseName())
				.build();
	}

	private CourseResponseDTO toResponseDTO(Course course) {
		return CourseResponseDTO.builder()
				.id(course.getId())
				.courseName(course.getCourseName())
				.build();
	}

	private void updateEntityFromDto(CourseRequestDTO requestDTO, Course course) {
		course.setCourseName(requestDTO.getCourseName());
	}

}
