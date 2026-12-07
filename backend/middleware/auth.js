import { verifyToken } from '../utils/crypto.js';
import { sendJson } from './http.js';

export function getAuthUser(req) {
  const header = req.headers.authorization || '';
  if (!header.startsWith('Bearer ')) return null;
  return verifyToken(header.slice(7).trim());
}

export function requireAdmin(req, res) {
  const user = getAuthUser(req);
  if (!user) {
    sendJson(res, 401, { error: 'Unauthorized. Please sign in as admin.' });
    return null;
  }
  return user;
}
