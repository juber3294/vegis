import { httpClient } from './httpClient';

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: 'CUSTOMER' | 'ADMIN' | 'MANAGER';
}

interface AuthResponse {
  accessToken: string;
  user: AuthUser;
}

export async function registerAccount(input: { name: string; email: string; password: string }) {
  const { data } = await httpClient.post<AuthResponse>('/auth/register', input);
  return data;
}

export async function login(input: { email: string; password: string }) {
  const { data } = await httpClient.post<AuthResponse>('/auth/login', input);
  return data;
}

export async function refreshSession() {
  const { data } = await httpClient.post<AuthResponse>('/auth/refresh');
  return data;
}

export async function logout() {
  await httpClient.post('/auth/logout');
}
