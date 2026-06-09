// Auth
export interface RegisterRequest {
  username: string;
  email: string;
  password: string;
}

export interface LoginRequest {
  username: string;
  password: string;
}

export interface AuthResponse {
  token: string;
  username: string;
  role: 'USER' | 'ADMIN';
}

// Categories
export interface Category {
  id: number;
  name: string;
  description: string;
}

// Quizzes
export interface QuizSummary {
  id: number;
  title: string;
  description: string;
  categoryName: string;
  timeLimitSeconds: number;
  createdAt: string;
  questionCount: number;
}

export interface QuizDetail {
  id: number;
  title: string;
  description: string;
  categoryName: string;
  timeLimitSeconds: number;
  questions: Question[];
}

export interface Question {
  id: number;
  text: string;
  options: Option[];
}

export interface Option {
  id: number;
  text: string;
}

// Attempt
export interface AnswerRequest {
  questionId: number;
  selectedOptionId: number | null;
}

export interface SubmitRequest {
  quizId: number;
  answers: AnswerRequest[];
}

export interface AnswerResult {
  questionId: number;
  questionText: string;
  selectedOptionId: number | null;
  correctOptionId: number;
  isCorrect: boolean;
}

export interface QuizResult {
  attemptId: number;
  score: number;
  totalQuestions: number;
  percentage: number;
  answerResults: AnswerResult[];
}

// Redux state
export interface AuthState {
  token: string | null;
  username: string | null;
  role: 'USER' | 'ADMIN' | null;
  loading: boolean;
  error: string | null;
}

export interface QuizState {
  categories: Category[];
  quizzes: QuizSummary[];
  currentQuiz: QuizDetail | null;
  result: QuizResult | null;
  loading: boolean;
  error: string | null;
}
