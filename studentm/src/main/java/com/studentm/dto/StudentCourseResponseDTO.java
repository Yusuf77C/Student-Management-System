package com.studentm.dto;

import com.studentm.enums.StudentCourseStatus;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class StudentCourseResponseDTO {

	private Long id;

	private Long studentId;

	private String studentName;

	private Long courseId;

	private String courseName;

	private Integer midtermScore;

	private Integer finalScore;

	private Double average;

	private StudentCourseStatus status;

}
