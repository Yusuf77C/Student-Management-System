package com.studentm.dto;

import com.studentm.validation.ValidationMessages;
import jakarta.validation.constraints.Email;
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
public class StudentRequestDTO {

	@NotBlank(message = ValidationMessages.NAME_REQUIRED)
	private String name;

	@NotBlank(message = ValidationMessages.EMAIL_REQUIRED)
	@Email(message = ValidationMessages.EMAIL_INVALID)
	private String email;

	@NotBlank(message = ValidationMessages.DEPARTMENT_REQUIRED)
	private String department;

}
