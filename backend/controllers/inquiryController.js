import { requireAdmin } from '../middleware/auth.js';
import { parseBody, sendJson } from '../middleware/http.js';
import { readDb, writeDb } from '../models/index.js';
import { generateId } from '../utils/crypto.js';

export async function listInquiries(req, res) {
  if (!requireAdmin(req, res)) return;
  const db = await readDb();
  sendJson(res, 200, [...db.inquiries].reverse());
}

export async function createInquiry(req, res) {
  const body = await parseBody(req);
  if (!body.name || !body.phone) {
    sendJson(res, 400, { error: 'Name and phone number are required.' });
    return;
  }

  const db = await readDb();
  const inquiry = {
    id: generateId('inq'),
    name: String(body.name).trim(),
    email: String(body.email || '').trim().toLowerCase(),
    phone: String(body.phone).trim(),
    interest: String(body.interest || '7-Day Free Trial').trim(),
    preferredSlot: String(body.preferredSlot || 'Flexible').trim(),
    goal: String(body.goal || '').trim(),
    status: 'new',
    createdAt: new Date().toISOString(),
  };

  db.inquiries.push(inquiry);
  await writeDb(db);
  sendJson(res, 201, inquiry);
}

export async function updateInquiry(req, res, id) {
  if (!requireAdmin(req, res)) return;
  const body = await parseBody(req);
  const db = await readDb();
  const idx = db.inquiries.findIndex((i) => i.id === id);
  if (idx === -1) {
    sendJson(res, 404, { error: 'Inquiry not found.' });
    return;
  }

  db.inquiries[idx] = { ...db.inquiries[idx], ...body, id: db.inquiries[idx].id };
  await writeDb(db);
  sendJson(res, 200, db.inquiries[idx]);
}

export async function deleteInquiry(req, res, id) {
  if (!requireAdmin(req, res)) return;
  const db = await readDb();
  const next = db.inquiries.filter((i) => i.id !== id);
  if (next.length === db.inquiries.length) {
    sendJson(res, 404, { error: 'Inquiry not found.' });
    return;
  }

  db.inquiries = next;
  await writeDb(db);
  sendJson(res, 200, { deleted: true });
}
