import api from './client';
import {
  LoginRequest, RegisterRequest, AuthResponse,
  Category, QuizSummary, QuizDetail, SubmitRequest, QuizResult
} from '../types';

export const authApi = {
  login: (data: LoginRequest) =>
    api.post<AuthResponse>('/api/auth/login', data).then(r => r.data),
  register: (data: RegisterRequest) =>
    api.post<AuthResponse>('/api/auth/register', data).then(r => r.data),
};

export const categoryApi = {
  getAll: () =>
    api.get<Category[]>('/api/categories').then(r => r.data),
};

export const quizApi = {
  getAll: () =>
    api.get<QuizSummary[]>('/api/quizzes').then(r => r.data),
  getByCategory: (categoryId: number) =>
    api.get<QuizSummary[]>(`/api/quizzes/category/${categoryId}`).then(r => r.data),
  getDetail: (id: number) =>
    api.get<QuizDetail>(`/api/quizzes/${id}`).then(r => r.data),
  submit: (data: SubmitRequest) =>
    api.post<QuizResult>('/api/quizzes/submit', data).then(r => r.data),
};
