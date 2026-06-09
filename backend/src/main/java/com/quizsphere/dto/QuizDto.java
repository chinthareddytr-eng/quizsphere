package com.quizsphere.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.time.LocalDateTime;
import java.util.List;

public class QuizDto {

    @Data
    public static class CreateRequest {
        @NotBlank
        private String title;
        private String description;
        @NotNull
        private Long categoryId;
        @NotNull
        private Integer timeLimitSeconds;
    }

    @Data
    public static class Response {
        private Long id;
        private String title;
        private String description;
        private String categoryName;
        private Integer timeLimitSeconds;
        private LocalDateTime createdAt;
        private Integer questionCount;
    }

    @Data
    public static class DetailResponse {
        private Long id;
        private String title;
        private String description;
        private String categoryName;
        private Integer timeLimitSeconds;
        private List<QuestionDto.Response> questions;
    }

    @Data
    public static class SubmitRequest {
        @NotNull
        private Long quizId;
        private List<AnswerRequest> answers;
    }

    @Data
    public static class AnswerRequest {
        private Long questionId;
        private Long selectedOptionId;
    }

    @Data
    @lombok.AllArgsConstructor
    public static class ResultResponse {
        private Long attemptId;
        private Integer score;
        private Integer totalQuestions;
        private Integer percentage;
        private List<AnswerResultDto> answerResults;
    }

    @Data
    @lombok.AllArgsConstructor
    public static class AnswerResultDto {
        private Long questionId;
        private String questionText;
        private Long selectedOptionId;
        private Long correctOptionId;
        private Boolean isCorrect;
    }
}
