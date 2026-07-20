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
public class DashboardResponseDTO {

	private long totalStudents;

	private long totalCourses;

	private int passedStudents;

	private int failedStudents;

	private double systemAverage;

}
