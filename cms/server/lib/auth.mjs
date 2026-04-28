import crypto from 'node:crypto';
import { getCookieValue, serializeCookie } from './runtime.mjs';

const SESSION_COOKIE = 'plume_cms_session';
const TWELVE_HOURS = 60 * 60 * 12;

function getAuthConfig() {
  const isProduction = process.env.NODE_ENV === 'production';

  const username = process.env.PLUME_CMS_ADMIN_USER || 'admin';
  const password = process.env.PLUME_CMS_ADMIN_PASSWORD || (isProduction ? '' : 'admin123456');
  const sessionSecret = process.env.PLUME_CMS_SESSION_SECRET || (isProduction ? '' : 'plume-cms-dev-secret');

  if (isProduction && (!password || !sessionSecret)) {
    throw new Error('\u751f\u4ea7\u73af\u5883\u5fc5\u987b\u8bbe\u7f6e PLUME_CMS_ADMIN_PASSWORD \u548c PLUME_CMS_SESSION_SECRET\u3002');
  }

  if (!isProduction && !process.env.PLUME_CMS_ADMIN_PASSWORD) {
    console.warn('[plume-cms] Using default dev credentials: admin / admin123456');
  }

  return {
    username,
    password,
    sessionSecret,
    secureCookie: isProduction,
  };
}

const authConfig = getAuthConfig();

function signPayload(payload) {
  return crypto
    .createHmac('sha256', authConfig.sessionSecret)
    .update(payload)
    .digest('base64url');
}

function encodeSession(username) {
  const payload = Buffer.from(JSON.stringify({
    username,
    exp: Date.now() + TWELVE_HOURS * 1000,
  })).toString('base64url');

  return `${payload}.${signPayload(payload)}`;
}

function decodeSession(token) {
  if (!token || !token.includes('.')) {
    return null;
  }

  const [payload, signature] = token.split('.');
  const expectedSignature = signPayload(payload);

  if (!signature || signature.length !== expectedSignature.length) {
    return null;
  }

  if (!crypto.timingSafeEqual(Buffer.from(signature), Buffer.from(expectedSignature))) {
    return null;
  }

  try {
    const data = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
    if (!data.exp || data.exp < Date.now()) {
      return null;
    }
    return data;
  } catch {
    return null;
  }
}

export function verifyCredentials(username, password) {
  return username === authConfig.username && password === authConfig.password;
}

export function createSessionCookie(username) {
  return serializeCookie(SESSION_COOKIE, encodeSession(username), {
    maxAge: TWELVE_HOURS,
    path: '/',
    secure: authConfig.secureCookie,
  });
}

export function clearSessionCookie() {
  return serializeCookie(SESSION_COOKIE, '', {
    maxAge: 0,
    path: '/',
    secure: authConfig.secureCookie,
  });
}

export function getSessionUser(request) {
  const token = getCookieValue(request.headers.cookie, SESSION_COOKIE);
  const session = decodeSession(token);
  return session?.username || '';
}

export function requireAuth(request, response, next) {
  const username = getSessionUser(request);

  if (!username) {
    response.status(401).json({ message: '\u672a\u767b\u5f55\u6216\u767b\u5f55\u5df2\u8fc7\u671f\u3002' });
    return;
  }

  request.cmsUser = username;
  next();
}
