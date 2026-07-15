import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { isAxiosError } from 'axios';
import * as authApi from '../services/authApi';
import type { AuthUser } from '../services/authApi';
import { setAccessToken } from '../services/tokenStore';

function extractErrorMessage(error: unknown, fallback: string) {
  if (isAxiosError(error) && typeof error.response?.data?.message === 'string') {
    return error.response.data.message as string;
  }
  return fallback;
}

interface AuthState {
  user: AuthUser | null;
  status: 'idle' | 'loading' | 'authenticated' | 'guest' | 'error';
  error?: string;
}

const initialState: AuthState = { user: null, status: 'idle' };

export const bootstrapAuth = createAsyncThunk('auth/bootstrap', async () => {
  const { accessToken, user } = await authApi.refreshSession();
  setAccessToken(accessToken);
  return user;
});

export const registerAccount = createAsyncThunk(
  'auth/register',
  async (input: { name: string; email: string; password: string }, { rejectWithValue }) => {
    try {
      const { accessToken, user } = await authApi.registerAccount(input);
      setAccessToken(accessToken);
      return user;
    } catch (error) {
      return rejectWithValue(extractErrorMessage(error, 'Registration failed'));
    }
  },
);

export const loginAccount = createAsyncThunk(
  'auth/login',
  async (input: { email: string; password: string }, { rejectWithValue }) => {
    try {
      const { accessToken, user } = await authApi.login(input);
      setAccessToken(accessToken);
      return user;
    } catch (error) {
      return rejectWithValue(extractErrorMessage(error, 'Login failed'));
    }
  },
);

export const logoutAccount = createAsyncThunk('auth/logout', async () => {
  await authApi.logout();
  setAccessToken(null);
});

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(bootstrapAuth.pending, (state) => {
        state.status = 'loading';
      })
      .addCase(bootstrapAuth.fulfilled, (state, action) => {
        state.status = 'authenticated';
        state.user = action.payload;
      })
      .addCase(bootstrapAuth.rejected, (state) => {
        state.status = 'guest';
        state.user = null;
      })
      .addCase(registerAccount.pending, (state) => {
        state.status = 'loading';
        state.error = undefined;
      })
      .addCase(registerAccount.fulfilled, (state, action) => {
        state.status = 'authenticated';
        state.user = action.payload;
      })
      .addCase(registerAccount.rejected, (state, action) => {
        state.status = 'error';
        state.error = (action.payload as string) ?? 'Registration failed';
      })
      .addCase(loginAccount.pending, (state) => {
        state.status = 'loading';
        state.error = undefined;
      })
      .addCase(loginAccount.fulfilled, (state, action) => {
        state.status = 'authenticated';
        state.user = action.payload;
      })
      .addCase(loginAccount.rejected, (state, action) => {
        state.status = 'error';
        state.error = (action.payload as string) ?? 'Login failed';
      })
      .addCase(logoutAccount.fulfilled, (state) => {
        state.status = 'guest';
        state.user = null;
      });
  },
});

export const authReducer = authSlice.reducer;
