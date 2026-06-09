package com.quizsphere.service;

import com.quizsphere.dto.QuizDto;
import com.quizsphere.dto.QuestionDto;
import com.quizsphere.entity.*;
import com.quizsphere.exception.ResourceNotFoundException;
import com.quizsphere.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class QuizService {

    private final QuizRepository quizRepository;
    private final CategoryRepository categoryRepository;
    private final QuestionRepository questionRepository;
    private final QuizAttemptRepository attemptRepository;
    private final UserRepository userRepository;

    public List<QuizDto.Response> getAllQuizzes() {
        return quizRepository.findAll().stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    public List<QuizDto.Response> getQuizzesByCategory(Long categoryId) {
        return quizRepository.findByCategoryId(categoryId).stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    public QuizDto.DetailResponse getQuizDetail(Long quizId) {
        Quiz quiz = quizRepository.findByIdWithCategory(quizId)
                .orElseThrow(() -> new ResourceNotFoundException("Quiz not found"));

        List<Question> questions = questionRepository.findByQuizId(quizId);

        QuizDto.DetailResponse response = new QuizDto.DetailResponse();
        response.setId(quiz.getId());
        response.setTitle(quiz.getTitle());
        response.setDescription(quiz.getDescription());
        response.setCategoryName(quiz.getCategory().getName());
        response.setTimeLimitSeconds(quiz.getTimeLimitSeconds());
        response.setQuestions(questions.stream().map(this::mapQuestionToResponse).collect(Collectors.toList()));
        return response;
    }

    @Transactional
    public QuizDto.Response createQuiz(QuizDto.CreateRequest request) {
        Category category = categoryRepository.findById(request.getCategoryId())
                .orElseThrow(() -> new ResourceNotFoundException("Category not found"));

        Quiz quiz = Quiz.builder()
                .title(request.getTitle())
                .description(request.getDescription())
                .category(category)
                .timeLimitSeconds(request.getTimeLimitSeconds())
                .build();

        return mapToResponse(quizRepository.save(quiz));
    }

    @Transactional
    public QuizDto.ResultResponse submitQuiz(QuizDto.SubmitRequest request, String username) {
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        Quiz quiz = quizRepository.findById(request.getQuizId())
                .orElseThrow(() -> new ResourceNotFoundException("Quiz not found"));

        List<Question> questions = questionRepository.findByQuizId(quiz.getId());

        int score = 0;
        List<AttemptAnswer> answers = new ArrayList<>();
        List<QuizDto.AnswerResultDto> resultDetails = new ArrayList<>();

        for (QuizDto.AnswerRequest answerReq : request.getAnswers()) {
            Question question = questions.stream()
                    .filter(q -> q.getId().equals(answerReq.getQuestionId()))
                    .findFirst()
                    .orElseThrow(() -> new ResourceNotFoundException("Question not found"));

            Option correctOption = question.getOptions().stream()
                    .filter(Option::getIsCorrect)
                    .findFirst()
                    .orElse(null);

            Option selectedOption = null;
            boolean isCorrect = false;

            if (answerReq.getSelectedOptionId() != null) {
                selectedOption = question.getOptions().stream()
                        .filter(o -> o.getId().equals(answerReq.getSelectedOptionId()))
                        .findFirst()
                        .orElse(null);

                isCorrect = selectedOption != null && selectedOption.getIsCorrect();
            }

            if (isCorrect) score++;

            AttemptAnswer answer = AttemptAnswer.builder()
                    .question(question)
                    .selectedOption(selectedOption)
                    .isCorrect(isCorrect)
                    .build();
            answers.add(answer);

            resultDetails.add(new QuizDto.AnswerResultDto(
                    question.getId(),
                    question.getText(),
                    selectedOption != null ? selectedOption.getId() : null,
                    correctOption != null ? correctOption.getId() : null,
                    isCorrect
            ));
        }

        QuizAttempt attempt = QuizAttempt.builder()
                .user(user)
                .quiz(quiz)
                .score(score)
                .totalQuestions(questions.size())
                .build();

        QuizAttempt saved = attemptRepository.save(attempt);
        answers.forEach(a -> a.setAttempt(saved));

        int percentage = questions.size() > 0 ? (score * 100) / questions.size() : 0;
        return new QuizDto.ResultResponse(saved.getId(), score, questions.size(), percentage, resultDetails);
    }

    private QuizDto.Response mapToResponse(Quiz quiz) {
        QuizDto.Response r = new QuizDto.Response();
        r.setId(quiz.getId());
        r.setTitle(quiz.getTitle());
        r.setDescription(quiz.getDescription());
        r.setCategoryName(quiz.getCategory() != null ? quiz.getCategory().getName() : null);
        r.setTimeLimitSeconds(quiz.getTimeLimitSeconds());
        r.setCreatedAt(quiz.getCreatedAt());
        r.setQuestionCount(quiz.getQuestions() != null ? quiz.getQuestions().size() : 0);
        return r;
    }

    private QuestionDto.Response mapQuestionToResponse(Question question) {
        QuestionDto.Response r = new QuestionDto.Response();
        r.setId(question.getId());
        r.setText(question.getText());
        r.setOptions(question.getOptions().stream().map(opt -> {
            QuestionDto.OptionDto o = new QuestionDto.OptionDto();
            o.setId(opt.getId());
            o.setText(opt.getText());
            o.setIsCorrect(null); // never expose correct answer to client during quiz
            return o;
        }).collect(Collectors.toList()));
        return r;
    }
}
