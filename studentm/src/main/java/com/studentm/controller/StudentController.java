package com.studentm.controller;

import java.net.URI;
import java.util.List;

import com.studentm.dto.FailedStudentResponseDTO;
import com.studentm.dto.StudentGeneralAverageResponseDTO;
import com.studentm.dto.StudentRequestDTO;
import com.studentm.dto.StudentResponseDTO;
import com.studentm.service.StudentService;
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
@RequestMapping("/api/students")
@RequiredArgsConstructor
public class StudentController {

	private final StudentService studentService;

	@PostMapping
	public ResponseEntity<StudentResponseDTO> createStudent(@Valid @RequestBody StudentRequestDTO requestDTO) {
		StudentResponseDTO response = studentService.createStudent(requestDTO);
		URI location = ServletUriComponentsBuilder.fromCurrentRequest()
				.path("/{id}")
				.buildAndExpand(response.getId())
				.toUri();
		return ResponseEntity.created(location).body(response);
	}

	@GetMapping
	public ResponseEntity<List<StudentResponseDTO>> getAllStudents() {
		return ResponseEntity.ok(studentService.getAllStudents());
	}

	@GetMapping("/failed")
	public ResponseEntity<List<FailedStudentResponseDTO>> getFailedStudents() {
		return ResponseEntity.ok(studentService.getFailedStudents());
	}

	@GetMapping("/{studentId}/average")
	public ResponseEntity<StudentGeneralAverageResponseDTO> getStudentGeneralAverage(
			@PathVariable Long studentId) {
		return ResponseEntity.ok(studentService.getGeneralAverage(studentId));
	}

	@GetMapping("/{id}")
	public ResponseEntity<StudentResponseDTO> getStudentById(@PathVariable Long id) {
		return ResponseEntity.ok(studentService.getStudentById(id));
	}

	@PutMapping("/{id}")
	public ResponseEntity<StudentResponseDTO> updateStudent(
			@PathVariable Long id,
			@Valid @RequestBody StudentRequestDTO requestDTO) {
		return ResponseEntity.ok(studentService.updateStudent(id, requestDTO));
	}

	@DeleteMapping("/{id}")
	public ResponseEntity<Void> deleteStudent(@PathVariable Long id) {
		studentService.deleteStudent(id);
		return ResponseEntity.noContent().build();
	}

}
