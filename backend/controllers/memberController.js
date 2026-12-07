import { requireAdmin } from '../middleware/auth.js';
import { parseBody, sendJson } from '../middleware/http.js';
import { readDb, writeDb } from '../models/index.js';
import { generateId } from '../utils/crypto.js';

export async function listMembers(req, res) {
  if (!requireAdmin(req, res)) return;
  const db = await readDb();
  sendJson(res, 200, db.members);
}

export async function createMember(req, res, { publicSignup = false } = {}) {
  if (!publicSignup && !requireAdmin(req, res)) return;
  const body = await parseBody(req);
  if (!body.name || !body.email || !body.phone) {
    sendJson(res, 400, { error: 'Name, email, and phone are required.' });
    return;
  }

  const db = await readDb();
  const plan = db.plans.find((p) => p.id === body.planId) || db.plans[0];
  const member = {
    id: generateId('mem'),
    name: String(body.name).trim(),
    email: String(body.email).trim().toLowerCase(),
    phone: String(body.phone).trim(),
    planId: plan ? plan.id : 'plan_foundation',
    planName: plan ? plan.name : 'Foundation',
    billingCycle: body.billingCycle === 'annual' ? 'annual' : 'monthly',
    status: 'active',
    goal: String(body.goal || 'General Fitness').trim(),
    joinedAt: new Date().toISOString().slice(0, 10),
  };

  db.members.push(member);
  await writeDb(db);
  sendJson(res, 201, member);
}

export async function updateMember(req, res, id) {
  if (!requireAdmin(req, res)) return;
  const body = await parseBody(req);
  const db = await readDb();
  const idx = db.members.findIndex((m) => m.id === id);
  if (idx === -1) {
    sendJson(res, 404, { error: 'Member not found.' });
    return;
  }

  const updated = { ...db.members[idx], ...body, id: db.members[idx].id };
  if (body.planId) {
    const plan = db.plans.find((p) => p.id === body.planId);
    if (plan) updated.planName = plan.name;
  }

  db.members[idx] = updated;
  await writeDb(db);
  sendJson(res, 200, updated);
}

export async function deleteMember(req, res, id) {
  if (!requireAdmin(req, res)) return;
  const db = await readDb();
  const next = db.members.filter((m) => m.id !== id);
  if (next.length === db.members.length) {
    sendJson(res, 404, { error: 'Member not found.' });
    return;
  }
  db.members = next;
  await writeDb(db);
  sendJson(res, 200, { deleted: true });
}
