package com.studentm.repository;

import java.util.List;

import com.studentm.entity.StudentCourse;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

@Repository
public interface StudentCourseRepository extends JpaRepository<StudentCourse, Long> {

	@Query("""
			SELECT sc FROM StudentCourse sc
			JOIN FETCH sc.student s
			JOIN FETCH sc.course c
			WHERE s.id = :studentId
			""")
	List<StudentCourse> findAllByStudentId(@Param("studentId") Long studentId);

	boolean existsByStudentIdAndCourseId(Long studentId, Long courseId);

	@Query("""
			SELECT sc FROM StudentCourse sc
			JOIN FETCH sc.student
			""")
	List<StudentCourse> findAllWithStudent();

}
