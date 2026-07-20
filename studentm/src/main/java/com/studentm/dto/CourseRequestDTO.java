package com.studentm.dto;

import com.studentm.validation.ValidationMessages;
import jakarta.validation.constraints.NotBlank;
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
public class CourseRequestDTO {

	@NotBlank(message = ValidationMessages.COURSE_NAME_REQUIRED)
	private String courseName;

}
