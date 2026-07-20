package com.studentm.dto;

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
public class FailedStudentResponseDTO {

	private Long studentId;

	private String studentName;

	private Double generalAverage;

}
