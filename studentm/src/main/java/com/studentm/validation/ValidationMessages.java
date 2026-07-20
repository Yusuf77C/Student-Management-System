package com.studentm.validation;

public final class ValidationMessages {

	private ValidationMessages() {
	}

	public static final String NAME_REQUIRED = "Name is required and cannot be blank";

	public static final String EMAIL_REQUIRED = "Email is required and cannot be blank";

	public static final String EMAIL_INVALID = "Email must be a valid email address";

	public static final String DEPARTMENT_REQUIRED = "Department is required and cannot be blank";

	public static final String COURSE_NAME_REQUIRED = "Course name is required and cannot be blank";

	public static final String STUDENT_ID_REQUIRED = "Student id is required";

	public static final String COURSE_ID_REQUIRED = "Course id is required";

	public static final String MIDTERM_SCORE_REQUIRED = "Midterm score is required";

	public static final String FINAL_SCORE_REQUIRED = "Final score is required";

	public static final String EXAM_SCORE_RANGE = "Exam score must be between 0 and 100";

}
