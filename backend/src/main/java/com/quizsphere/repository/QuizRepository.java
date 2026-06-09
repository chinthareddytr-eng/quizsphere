package com.quizsphere.repository;

import com.quizsphere.entity.Quiz;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.List;

public interface QuizRepository extends JpaRepository<Quiz, Long> {
    List<Quiz> findByCategoryId(Long categoryId);

    @Query("SELECT q FROM Quiz q JOIN FETCH q.category WHERE q.id = :id")
    java.util.Optional<Quiz> findByIdWithCategory(@Param("id") Long id);
}
