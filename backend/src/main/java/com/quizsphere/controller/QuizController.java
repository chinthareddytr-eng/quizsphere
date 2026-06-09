package com.quizsphere.controller;

import com.quizsphere.dto.QuizDto;
import com.quizsphere.service.QuizService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/quizzes")
@RequiredArgsConstructor
@Tag(name = "Quizzes", description = "Quiz management and submission")
public class QuizController {

    private final QuizService quizService;

    @GetMapping
    @Operation(summary = "Get all quizzes")
    public ResponseEntity<List<QuizDto.Response>> getAllQuizzes() {
        return ResponseEntity.ok(quizService.getAllQuizzes());
    }

    @GetMapping("/category/{categoryId}")
    @Operation(summary = "Get quizzes by category")
    public ResponseEntity<List<QuizDto.Response>> getByCategory(@PathVariable Long categoryId) {
        return ResponseEntity.ok(quizService.getQuizzesByCategory(categoryId));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get quiz detail with questions")
    public ResponseEntity<QuizDto.DetailResponse> getQuizDetail(@PathVariable Long id) {
        return ResponseEntity.ok(quizService.getQuizDetail(id));
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Create a new quiz (Admin only)", security = @SecurityRequirement(name = "bearerAuth"))
    public ResponseEntity<QuizDto.Response> createQuiz(@Valid @RequestBody QuizDto.CreateRequest request) {
        return ResponseEntity.ok(quizService.createQuiz(request));
    }

    @PostMapping("/submit")
    @Operation(summary = "Submit quiz answers and get score", security = @SecurityRequirement(name = "bearerAuth"))
    public ResponseEntity<QuizDto.ResultResponse> submitQuiz(
            @Valid @RequestBody QuizDto.SubmitRequest request,
            @AuthenticationPrincipal UserDetails userDetails) {
        return ResponseEntity.ok(quizService.submitQuiz(request, userDetails.getUsername()));
    }
}
