import { requireAdmin } from '../middleware/auth.js';
import { parseBody, sendJson } from '../middleware/http.js';
import { readDb } from '../models/index.js';
import { signToken, verifyPassword } from '../utils/crypto.js';

export async function login(req, res) {
  const body = await parseBody(req);
  const email = String(body.email || '').trim().toLowerCase();
  const password = String(body.password || '');
  const db = await readDb();
  const admin = db.admins.find((a) => a.email.toLowerCase() === email);

  if (!admin || !verifyPassword(password, admin.passwordHash)) {
    sendJson(res, 401, { error: 'Invalid email or password.' });
    return;
  }

  const token = signToken({
    sub: admin.id,
    email: admin.email,
    name: admin.name,
    role: admin.role,
  });

  sendJson(res, 200, {
    token,
    admin: {
      id: admin.id,
      name: admin.name,
      email: admin.email,
      role: admin.role,
    },
  });
}

export async function getCurrentAdmin(req, res) {
  const user = requireAdmin(req, res);
  if (!user) return;
  sendJson(res, 200, { admin: user });
}
