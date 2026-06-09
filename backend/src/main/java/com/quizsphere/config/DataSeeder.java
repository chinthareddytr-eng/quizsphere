package com.quizsphere.config;

import com.quizsphere.entity.*;
import com.quizsphere.repository.*;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.util.List;

@Component
@RequiredArgsConstructor
@Slf4j
public class DataSeeder implements CommandLineRunner {

    private final CategoryRepository categoryRepository;
    private final QuizRepository quizRepository;
    private final QuestionRepository questionRepository;
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) {
        if (categoryRepository.count() > 0) return;

        log.info("Seeding initial data...");

        User admin = User.builder()
                .username("admin")
                .email("admin@quizsphere.com")
                .password(passwordEncoder.encode("admin123"))
                .role(User.Role.ADMIN)
                .build();
        userRepository.save(admin);

        Category java = categoryRepository.save(Category.builder().name("Java").description("Core Java and Spring Boot concepts").build());
        Category webDev = categoryRepository.save(Category.builder().name("Web Development").description("HTML, CSS, JavaScript, and React").build());
        Category cloud = categoryRepository.save(Category.builder().name("Cloud & DevOps").description("AWS, Docker, Kubernetes, and CI/CD").build());

        Quiz javaQuiz = quizRepository.save(Quiz.builder()
                .title("Java Fundamentals")
                .description("Test your core Java knowledge including OOP, collections, and multithreading")
                .category(java)
                .timeLimitSeconds(300)
                .build());

        seedQuestion(javaQuiz, "Which keyword is used to prevent a class from being subclassed in Java?", List.of("abstract", "static", "final", "private"), 2);
        seedQuestion(javaQuiz, "What is the default value of an int variable in Java?", List.of("null", "0", "undefined", "-1"), 1);
        seedQuestion(javaQuiz, "Which collection does NOT allow duplicate elements?", List.of("ArrayList", "LinkedList", "HashSet", "Vector"), 2);
        seedQuestion(javaQuiz, "What does JVM stand for?", List.of("Java Variable Machine", "Java Virtual Machine", "Java Verified Module", "Java Version Manager"), 1);
        seedQuestion(javaQuiz, "Which interface must be implemented to create a thread?", List.of("Runnable", "Callable", "Thread", "Executable"), 0);

        Quiz webQuiz = quizRepository.save(Quiz.builder()
                .title("Web Development Basics")
                .description("HTML, CSS, JavaScript, and React fundamentals")
                .category(webDev)
                .timeLimitSeconds(240)
                .build());

        seedQuestion(webQuiz, "Which HTML tag is used to link an external stylesheet?", List.of("<script>", "<style>", "<link>", "<css>"), 2);
        seedQuestion(webQuiz, "What does CSS stand for?", List.of("Computer Style Sheets", "Cascading Style Sheets", "Creative Style System", "Colorful Style Sheets"), 1);
        seedQuestion(webQuiz, "Which React hook is used to manage local component state?", List.of("useEffect", "useRef", "useContext", "useState"), 3);
        seedQuestion(webQuiz, "What is the correct way to define an arrow function in JavaScript?", List.of("function => () {}", "const fn = () => {}", "fn() => {}", "arrow fn() {}"), 1);
        seedQuestion(webQuiz, "Which HTTP method is typically used to update an existing resource?", List.of("GET", "POST", "PUT", "DELETE"), 2);

        Quiz cloudQuiz = quizRepository.save(Quiz.builder()
                .title("Cloud & DevOps Essentials")
                .description("AWS services, Docker, Kubernetes, and CI/CD pipelines")
                .category(cloud)
                .timeLimitSeconds(300)
                .build());

        seedQuestion(cloudQuiz, "Which AWS service is used to store static files and host static websites?", List.of("EC2", "RDS", "S3", "Lambda"), 2);
        seedQuestion(cloudQuiz, "What is the purpose of a Dockerfile?", List.of("Define network rules", "Define instructions to build a Docker image", "Configure Kubernetes pods", "Set up CI/CD pipelines"), 1);
        seedQuestion(cloudQuiz, "In Kubernetes, what is the smallest deployable unit?", List.of("Container", "Node", "Pod", "Cluster"), 2);
        seedQuestion(cloudQuiz, "What does CI/CD stand for?", List.of("Continuous Integration / Continuous Deployment", "Code Integration / Code Deployment", "Continuous Iteration / Continuous Design", "Cloud Integration / Cloud Deployment"), 0);
        seedQuestion(cloudQuiz, "Which AWS service runs code without provisioning or managing servers?", List.of("EC2", "ECS", "Lambda", "Elastic Beanstalk"), 2);

        log.info("Seeding complete — 3 categories, 3 quizzes, 15 questions");
    }

    private void seedQuestion(Quiz quiz, String text, List<String> options, int correctIndex) {
        Question question = Question.builder()
                .text(text)
                .quiz(quiz)
                .options(new java.util.ArrayList<>())
                .build();

        Question savedQuestion = questionRepository.save(question);

        for (int i = 0; i < options.size(); i++) {
            Option option = Option.builder()
                    .text(options.get(i))
                    .isCorrect(i == correctIndex)
                    .question(savedQuestion)
                    .build();
            savedQuestion.getOptions().add(option);
        }
        questionRepository.save(savedQuestion);
    }
}