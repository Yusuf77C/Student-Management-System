package com.studentm.dto;

import com.studentm.validation.ValidationMessages;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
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
public class StudentCourseRequestDTO {

	@NotNull(message = ValidationMessages.STUDENT_ID_REQUIRED)
	private Long studentId;

	@NotNull(message = ValidationMessages.COURSE_ID_REQUIRED)
	private Long courseId;

	@NotNull(message = ValidationMessages.MIDTERM_SCORE_REQUIRED)
	@Min(value = 0, message = ValidationMessages.EXAM_SCORE_RANGE)
	@Max(value = 100, message = ValidationMessages.EXAM_SCORE_RANGE)
	private Integer midtermScore;

	@NotNull(message = ValidationMessages.FINAL_SCORE_REQUIRED)
	@Min(value = 0, message = ValidationMessages.EXAM_SCORE_RANGE)
	@Max(value = 100, message = ValidationMessages.EXAM_SCORE_RANGE)
	private Integer finalScore;

}
