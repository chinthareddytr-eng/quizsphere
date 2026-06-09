import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Provider } from 'react-redux';
import { store } from './store';
import './styles/global.css';

import LoginPage    from './pages/auth/LoginPage';
import RegisterPage from './pages/auth/RegisterPage';
import Dashboard    from './pages/dashboard/Dashboard';
import QuizzesPage  from './pages/quiz/QuizzesPage';
import QuizPage     from './pages/quiz/QuizPage';
import ResultPage   from './pages/quiz/ResultPage';
import ProtectedRoute from './components/common/ProtectedRoute';

const App: React.FC = () => (
  <Provider store={store}>
    <BrowserRouter>
      <Routes>
        <Route path="/login"    element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />

        <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
        <Route path="/quizzes"   element={<ProtectedRoute><QuizzesPage /></ProtectedRoute>} />
        <Route path="/quiz/:id"  element={<ProtectedRoute><QuizPage /></ProtectedRoute>} />
        <Route path="/result/:id" element={<ProtectedRoute><ResultPage /></ProtectedRoute>} />

        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </BrowserRouter>
  </Provider>
);

export default App;
