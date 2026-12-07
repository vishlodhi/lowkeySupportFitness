import { requireAdmin } from '../middleware/auth.js';
import { parseBody, sendJson } from '../middleware/http.js';
import { readDb, writeDb } from '../models/index.js';
import { generateId } from '../utils/crypto.js';

export async function listCollection(_req, res, key) {
  const db = await readDb();
  sendJson(res, 200, db[key] || []);
}

export async function deleteFromCollection(req, res, key, id, notFoundLabel) {
  if (!requireAdmin(req, res)) return;
  const db = await readDb();
  const current = db[key] || [];
  const next = current.filter((item) => item.id !== id);
  if (next.length === current.length) {
    sendJson(res, 404, { error: `${notFoundLabel} not found.` });
    return;
  }
  db[key] = next;
  await writeDb(db);
  sendJson(res, 200, { deleted: true });
}

export async function createPlan(req, res) {
  if (!requireAdmin(req, res)) return;
  const body = await parseBody(req);
  if (!body.name || !body.monthlyPrice) {
    sendJson(res, 400, { error: 'Plan name and monthlyPrice are required.' });
    return;
  }
  const db = await readDb();
  const plan = {
    id: generateId('plan'),
    name: String(body.name).trim(),
    badge: String(body.badge || 'Membership').trim(),
    monthlyPrice: Number(body.monthlyPrice),
    annualPrice: Number(body.annualPrice || Number(body.monthlyPrice) * 10),
    description: String(body.description || '').trim(),
    features: Array.isArray(body.features)
      ? body.features.map((f) => String(f).trim()).filter(Boolean)
      : [],
    popular: Boolean(body.popular),
  };
  db.plans.push(plan);
  await writeDb(db);
  sendJson(res, 201, plan);
}

export async function updatePlan(req, res, id) {
  if (!requireAdmin(req, res)) return;
  const body = await parseBody(req);
  const db = await readDb();
  const idx = db.plans.findIndex((p) => p.id === id);
  if (idx === -1) {
    sendJson(res, 404, { error: 'Plan not found.' });
    return;
  }
  db.plans[idx] = {
    ...db.plans[idx],
    ...body,
    id: db.plans[idx].id,
    monthlyPrice: body.monthlyPrice !== undefined ? Number(body.monthlyPrice) : db.plans[idx].monthlyPrice,
    annualPrice: body.annualPrice !== undefined ? Number(body.annualPrice) : db.plans[idx].annualPrice,
  };
  await writeDb(db);
  sendJson(res, 200, db.plans[idx]);
}

export async function createProgram(req, res) {
  if (!requireAdmin(req, res)) return;
  const body = await parseBody(req);
  if (!body.title || !body.category) {
    sendJson(res, 400, { error: 'Program title and category are required.' });
    return;
  }
  const db = await readDb();
  const program = {
    id: generateId('prog'),
    title: String(body.title).trim(),
    category: String(body.category).trim(),
    level: String(body.level || 'All Levels').trim(),
    duration: String(body.duration || '50 min').trim(),
    schedule: String(body.schedule || 'Mon / Wed / Fri • 7:00 AM').trim(),
    coach: String(body.coach || 'Vishal Lodhi').trim(),
    capacity: Number(body.capacity || 15),
    enrolled: Number(body.enrolled || 0),
    summary: String(body.summary || '').trim(),
  };
  db.programs.push(program);
  await writeDb(db);
  sendJson(res, 201, program);
}

export async function updateProgram(req, res, id) {
  if (!requireAdmin(req, res)) return;
  const body = await parseBody(req);
  const db = await readDb();
  const idx = db.programs.findIndex((p) => p.id === id);
  if (idx === -1) {
    sendJson(res, 404, { error: 'Program not found.' });
    return;
  }
  db.programs[idx] = { ...db.programs[idx], ...body, id: db.programs[idx].id };
  await writeDb(db);
  sendJson(res, 200, db.programs[idx]);
}

export async function createTrainer(req, res) {
  if (!requireAdmin(req, res)) return;
  const body = await parseBody(req);
  if (!body.name || !body.specialty) {
    sendJson(res, 400, { error: 'Trainer name and specialty are required.' });
    return;
  }
  const db = await readDb();
  const trainer = {
    id: generateId('tr'),
    name: String(body.name).trim(),
    photo: String(body.photo || '').trim(),
    specialty: String(body.specialty).trim(),
    experience: String(body.experience || '4 yrs').trim(),
    certifications: String(body.certifications || 'Certified Coach').trim(),
    bio: String(body.bio || '').trim(),
  };
  db.trainers.push(trainer);
  await writeDb(db);
  sendJson(res, 201, trainer);
}

export async function createTransformation(req, res) {
  if (!requireAdmin(req, res)) return;
  const body = await parseBody(req);
  if (!body.name || !body.result) {
    sendJson(res, 400, { error: 'Member name and transformation result are required.' });
    return;
  }
  const db = await readDb();
  if (!Array.isArray(db.transformations)) db.transformations = [];
  const item = {
    id: generateId('trf'),
    name: String(body.name).trim(),
    result: String(body.result).trim(),
    timeframe: String(body.timeframe || '16 Weeks').trim(),
    plan: String(body.plan || 'Support Pro').trim(),
    story: String(body.story || '').trim(),
    image: String(body.image || '').trim(),
    createdAt: new Date().toISOString().slice(0, 10),
  };
  db.transformations.unshift(item);
  await writeDb(db);
  sendJson(res, 201, item);
}
