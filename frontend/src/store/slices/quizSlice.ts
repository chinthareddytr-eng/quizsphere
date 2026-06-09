import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { categoryApi, quizApi } from '../../api/services';
import { QuizState, SubmitRequest } from '../../types';

const initialState: QuizState = {
  categories: [],
  quizzes: [],
  currentQuiz: null,
  result: null,
  loading: false,
  error: null,
};

export const fetchCategories = createAsyncThunk('quiz/fetchCategories', async (_, { rejectWithValue }) => {
  try { return await categoryApi.getAll(); }
  catch (err: any) { return rejectWithValue(err.response?.data?.message || 'Failed to load categories'); }
});

export const fetchQuizzes = createAsyncThunk('quiz/fetchQuizzes', async (categoryId: number | undefined, { rejectWithValue }) => {
  try {
    return categoryId ? await quizApi.getByCategory(categoryId) : await quizApi.getAll();
  } catch (err: any) {
    return rejectWithValue(err.response?.data?.message || 'Failed to load quizzes');
  }
});

export const fetchQuizDetail = createAsyncThunk('quiz/fetchDetail', async (id: number, { rejectWithValue }) => {
  try { return await quizApi.getDetail(id); }
  catch (err: any) { return rejectWithValue(err.response?.data?.message || 'Failed to load quiz'); }
});

export const submitQuiz = createAsyncThunk('quiz/submit', async (data: SubmitRequest, { rejectWithValue }) => {
  try { return await quizApi.submit(data); }
  catch (err: any) { return rejectWithValue(err.response?.data?.message || 'Submission failed'); }
});

const quizSlice = createSlice({
  name: 'quiz',
  initialState,
  reducers: {
    clearResult(state) { state.result = null; },
    clearCurrentQuiz(state) { state.currentQuiz = null; },
    clearError(state) { state.error = null; },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchCategories.fulfilled, (state, action) => { state.categories = Array.isArray(action.payload) ? action.payload : []; })
      .addCase(fetchQuizzes.pending, (state) => { state.loading = true; state.error = null; })
      .addCase(fetchQuizzes.fulfilled, (state, action) => { state.loading = false; state.quizzes = Array.isArray(action.payload) ? action.payload : [];})
      .addCase(fetchQuizzes.rejected, (state, action: any) => { state.loading = false; state.error = action.payload; })
      .addCase(fetchQuizDetail.pending, (state) => { state.loading = true; state.currentQuiz = null; })
      .addCase(fetchQuizDetail.fulfilled, (state, action) => { state.loading = false; state.currentQuiz = action.payload; })
      .addCase(fetchQuizDetail.rejected, (state, action: any) => { state.loading = false; state.error = action.payload; })
      .addCase(submitQuiz.pending, (state) => { state.loading = true; })
      .addCase(submitQuiz.fulfilled, (state, action) => { state.loading = false; state.result = action.payload; })
      .addCase(submitQuiz.rejected, (state, action: any) => { state.loading = false; state.error = action.payload; });
  },
});

export const { clearResult, clearCurrentQuiz, clearError } = quizSlice.actions;
export default quizSlice.reducer;
