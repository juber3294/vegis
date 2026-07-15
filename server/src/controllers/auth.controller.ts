import type { RequestHandler } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { prisma } from '../config/prisma.js';
import { env } from '../config/env.js';
import { durationToMs } from '../utils/time.js';
import type { AuthTokenPayload } from '../middlewares/auth.js';

const REFRESH_COOKIE = 'vegis_refresh';

function issueTokens(payload: AuthTokenPayload) {
  const accessToken = jwt.sign(payload, env.JWT_SECRET, { expiresIn: env.JWT_ACCESS_TTL as jwt.SignOptions['expiresIn'] });
  const refreshToken = jwt.sign(payload, env.JWT_REFRESH_SECRET, { expiresIn: env.JWT_REFRESH_TTL as jwt.SignOptions['expiresIn'] });
  return { accessToken, refreshToken };
}

function setRefreshCookie(res: Parameters<RequestHandler>[1], refreshToken: string) {
  res.cookie(REFRESH_COOKIE, refreshToken, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    maxAge: durationToMs(env.JWT_REFRESH_TTL),
    path: '/api/auth',
  });
}

function toPublicUser(user: { id: string; name: string; email: string; role: string }) {
  return { id: user.id, name: user.name, email: user.email, role: user.role };
}

export const register: RequestHandler = async (req, res) => {
  const { name, email, password } = req.body as { name: string; email: string; password: string };

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) return res.status(409).json({ message: 'An account with this email already exists' });

  const passwordHash = await bcrypt.hash(password, 10);
  const user = await prisma.user.create({ data: { name, email, password: passwordHash } });

  const payload: AuthTokenPayload = { sub: user.id, role: user.role };
  const { accessToken, refreshToken } = issueTokens(payload);
  setRefreshCookie(res, refreshToken);

  return res.status(201).json({ accessToken, user: toPublicUser(user) });
};

export const login: RequestHandler = async (req, res) => {
  const { email, password } = req.body as { email: string; password: string };

  const user = await prisma.user.findUnique({ where: { email } });
  if (!user || !(await bcrypt.compare(password, user.password))) {
    return res.status(401).json({ message: 'Invalid email or password' });
  }

  const payload: AuthTokenPayload = { sub: user.id, role: user.role };
  const { accessToken, refreshToken } = issueTokens(payload);
  setRefreshCookie(res, refreshToken);

  return res.json({ accessToken, user: toPublicUser(user) });
};

export const refresh: RequestHandler = async (req, res) => {
  const token = req.cookies?.[REFRESH_COOKIE];
  if (!token) return res.status(401).json({ message: 'Missing refresh token' });

  let payload: AuthTokenPayload;
  try {
    payload = jwt.verify(token, env.JWT_REFRESH_SECRET) as AuthTokenPayload;
  } catch {
    return res.status(401).json({ message: 'Invalid or expired refresh token' });
  }

  const user = await prisma.user.findUnique({ where: { id: payload.sub } });
  if (!user) return res.status(401).json({ message: 'Account no longer exists' });

  const { accessToken, refreshToken } = issueTokens({ sub: user.id, role: user.role });
  setRefreshCookie(res, refreshToken);

  return res.json({ accessToken, user: toPublicUser(user) });
};

export const me: RequestHandler = async (req, res) => {
  const user = await prisma.user.findUnique({ where: { id: req.user!.sub } });
  if (!user) return res.status(404).json({ message: 'User not found' });
  return res.json({ user: toPublicUser(user) });
};

export const logout: RequestHandler = (_req, res) => {
  res.clearCookie(REFRESH_COOKIE, { path: '/api/auth' });
  return res.status(204).send();
};
