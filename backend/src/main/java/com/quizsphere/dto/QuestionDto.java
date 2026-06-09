package com.quizsphere.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;
import java.util.List;

public class QuestionDto {

    @Data
    public static class CreateRequest {
        @NotBlank
        private String text;
        @NotNull
        private Long quizId;
        private List<OptionDto> options;
    }

    @Data
    public static class Response {
        private Long id;
        private String text;
        private List<OptionDto> options;
    }

    @Data
    public static class OptionDto {
        private Long id;
        private String text;
        private Boolean isCorrect;
    }
}
