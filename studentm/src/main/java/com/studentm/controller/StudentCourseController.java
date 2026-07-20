package com.studentm.controller;

import java.net.URI;
import java.util.List;

import com.studentm.dto.StudentCourseRequestDTO;
import com.studentm.dto.StudentCourseResponseDTO;
import com.studentm.dto.StudentCoursesByStudentResponseDTO;
import com.studentm.service.StudentCourseService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.servlet.support.ServletUriComponentsBuilder;

@RestController
@RequestMapping("/api/student-courses")
@RequiredArgsConstructor
public class StudentCourseController {

	private final StudentCourseService studentCourseService;

	@PostMapping
	public ResponseEntity<StudentCourseResponseDTO> assignCourseToStudent(
			@Valid @RequestBody StudentCourseRequestDTO requestDTO) {
		StudentCourseResponseDTO response = studentCourseService.assignCourseToStudent(requestDTO);
		URI location = ServletUriComponentsBuilder.fromCurrentRequest()
				.path("/{id}")
				.buildAndExpand(response.getId())
				.toUri();
		return ResponseEntity.created(location).body(response);
	}

	@GetMapping
	public ResponseEntity<List<StudentCourseResponseDTO>> getAllStudentCourses() {
		return ResponseEntity.ok(studentCourseService.getAllStudentCourses());
	}

	@GetMapping("/student/{studentId}")
	public ResponseEntity<List<StudentCoursesByStudentResponseDTO>> getCoursesAndScoresByStudentId(
			@PathVariable Long studentId) {
		return ResponseEntity.ok(studentCourseService.getCoursesAndScoresByStudentId(studentId));
	}

	@PutMapping("/{id}")
	public ResponseEntity<StudentCourseResponseDTO> updateScores(
			@PathVariable Long id,
			@Valid @RequestBody StudentCourseRequestDTO requestDTO) {
		return ResponseEntity.ok(studentCourseService.updateScores(id, requestDTO));
	}

	@DeleteMapping("/{id}")
	public ResponseEntity<Void> deleteStudentCourse(@PathVariable Long id) {
		studentCourseService.deleteStudentCourse(id);
		return ResponseEntity.noContent().build();
	}

}
