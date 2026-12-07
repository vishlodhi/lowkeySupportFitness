import http from 'node:http';
import { signToken, verifyToken } from './lib/auth.js';
import { ensureDb, generateId, readDb, verifyPassword, writeDb } from './lib/store.js';

const PORT = Number(process.env.PORT || 5000);

function sendJson(res, statusCode, payload) {
  res.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET,POST,PUT,PATCH,DELETE,OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
  });
  res.end(JSON.stringify(payload));
}

function parseBody(req) {
  return new Promise((resolve, reject) => {
    let raw = '';
    req.on('data', (chunk) => {
      raw += chunk;
      if (raw.length > 6_000_000) {
        reject(new Error('Payload too large'));
      }
    });
    req.on('end', () => {
      if (!raw.trim()) {
        resolve({});
        return;
      }
      try {
        resolve(JSON.parse(raw));
      } catch {
        reject(new Error('Invalid JSON body'));
      }
    });
    req.on('error', reject);
  });
}

function getAuthUser(req) {
  const header = req.headers.authorization || '';
  if (!header.startsWith('Bearer ')) return null;
  return verifyToken(header.slice(7).trim());
}

function requireAdmin(req, res) {
  const user = getAuthUser(req);
  if (!user) {
    sendJson(res, 401, { error: 'Unauthorized. Please sign in as admin.' });
    return null;
  }
  return user;
}

function matchPath(pathname, pattern) {
  const pathParts = pathname.split('/').filter(Boolean);
  const patternParts = pattern.split('/').filter(Boolean);
  if (pathParts.length !== patternParts.length) return null;

  const params = {};
  for (let i = 0; i < patternParts.length; i += 1) {
    if (patternParts[i].startsWith(':')) {
      params[patternParts[i].slice(1)] = decodeURIComponent(pathParts[i]);
    } else if (patternParts[i] !== pathParts[i]) {
      return null;
    }
  }
  return params;
}

const server = http.createServer(async (req, res) => {
  if (req.method === 'OPTIONS') {
    sendJson(res, 204, {});
    return;
  }

  const url = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`);
  const { pathname } = url;

  try {
    // Health check
    if (req.method === 'GET' && pathname === '/api/health') {
      sendJson(res, 200, {
        status: 'ok',
        service: 'LowKey Support Fitness API',
        timestamp: new Date().toISOString(),
      });
      return;
    }

    // Public site overview
    if (req.method === 'GET' && pathname === '/api/overview') {
      const db = readDb();
      sendJson(res, 200, {
        gymInfo: db.gymInfo,
        plans: db.plans,
        programs: db.programs,
        trainers: db.trainers,
        transformations: db.transformations || [],
        stats: {
          activeMembers: db.members.filter((m) => m.status === 'active').length,
          totalPrograms: db.programs.length,
          coachesCount: db.trainers.length,
        },
      });
      return;
    }

    // Auth routes
    if (req.method === 'POST' && pathname === '/api/auth/login') {
      const body = await parseBody(req);
      const email = String(body.email || '').trim().toLowerCase();
      const password = String(body.password || '');
      const db = readDb();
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
      return;
    }

    if (req.method === 'GET' && pathname === '/api/auth/me') {
      const user = requireAdmin(req, res);
      if (!user) return;
      sendJson(res, 200, { admin: user });
      return;
    }

    // Dashboard metrics (Admin)
    if (req.method === 'GET' && pathname === '/api/dashboard') {
      if (!requireAdmin(req, res)) return;
      const db = readDb();
      const activeMembers = db.members.filter((m) => m.status === 'active');
      const planMap = new Map(db.plans.map((p) => [p.id, p]));
      const estimatedMonthlyRevenue = activeMembers.reduce((sum, member) => {
        const plan = planMap.get(member.planId);
        if (!plan) return sum;
        if (member.billingCycle === 'annual') {
          return sum + Math.round(plan.annualPrice / 12);
        }
        return sum + plan.monthlyPrice;
      }, 0);

      sendJson(res, 200, {
        metrics: {
          totalMembers: db.members.length,
          activeMembers: activeMembers.length,
          pausedMembers: db.members.filter((m) => m.status === 'paused').length,
          newInquiries: db.inquiries.filter((i) => i.status === 'new').length,
          totalInquiries: db.inquiries.length,
          totalPrograms: db.programs.length,
          totalTrainers: db.trainers.length,
          estimatedMonthlyRevenue,
        },
        recentInquiries: [...db.inquiries].slice(-5).reverse(),
        recentMembers: [...db.members].slice(-5).reverse(),
      });
      return;
    }

    // Plans
    if (req.method === 'GET' && pathname === '/api/plans') {
      const db = readDb();
      sendJson(res, 200, db.plans);
      return;
    }

    if (req.method === 'POST' && pathname === '/api/plans') {
      if (!requireAdmin(req, res)) return;
      const body = await parseBody(req);
      if (!body.name || !body.monthlyPrice) {
        sendJson(res, 400, { error: 'Plan name and monthlyPrice are required.' });
        return;
      }
      const db = readDb();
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
      writeDb(db);
      sendJson(res, 201, plan);
      return;
    }

    const planParams = matchPath(pathname, '/api/plans/:id');
    if (planParams && req.method === 'PUT') {
      if (!requireAdmin(req, res)) return;
      const body = await parseBody(req);
      const db = readDb();
      const idx = db.plans.findIndex((p) => p.id === planParams.id);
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
      writeDb(db);
      sendJson(res, 200, db.plans[idx]);
      return;
    }

    if (planParams && req.method === 'DELETE') {
      if (!requireAdmin(req, res)) return;
      const db = readDb();
      const next = db.plans.filter((p) => p.id !== planParams.id);
      if (next.length === db.plans.length) {
        sendJson(res, 404, { error: 'Plan not found.' });
        return;
      }
      db.plans = next;
      writeDb(db);
      sendJson(res, 200, { deleted: true });
      return;
    }

    // Programs
    if (req.method === 'GET' && pathname === '/api/programs') {
      const db = readDb();
      sendJson(res, 200, db.programs);
      return;
    }

    if (req.method === 'POST' && pathname === '/api/programs') {
      if (!requireAdmin(req, res)) return;
      const body = await parseBody(req);
      if (!body.title || !body.category) {
        sendJson(res, 400, { error: 'Program title and category are required.' });
        return;
      }
      const db = readDb();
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
      writeDb(db);
      sendJson(res, 201, program);
      return;
    }

    const programParams = matchPath(pathname, '/api/programs/:id');
    if (programParams && req.method === 'PUT') {
      if (!requireAdmin(req, res)) return;
      const body = await parseBody(req);
      const db = readDb();
      const idx = db.programs.findIndex((p) => p.id === programParams.id);
      if (idx === -1) {
        sendJson(res, 404, { error: 'Program not found.' });
        return;
      }
      db.programs[idx] = { ...db.programs[idx], ...body, id: db.programs[idx].id };
      writeDb(db);
      sendJson(res, 200, db.programs[idx]);
      return;
    }

    if (programParams && req.method === 'DELETE') {
      if (!requireAdmin(req, res)) return;
      const db = readDb();
      const next = db.programs.filter((p) => p.id !== programParams.id);
      if (next.length === db.programs.length) {
        sendJson(res, 404, { error: 'Program not found.' });
        return;
      }
      db.programs = next;
      writeDb(db);
      sendJson(res, 200, { deleted: true });
      return;
    }

    // Trainers
    if (req.method === 'GET' && pathname === '/api/trainers') {
      const db = readDb();
      sendJson(res, 200, db.trainers);
      return;
    }

    if (req.method === 'POST' && pathname === '/api/trainers') {
      if (!requireAdmin(req, res)) return;
      const body = await parseBody(req);
      if (!body.name || !body.specialty) {
        sendJson(res, 400, { error: 'Trainer name and specialty are required.' });
        return;
      }
      const db = readDb();
      const trainer = {
        id: generateId('tr'),
        name: String(body.name).trim(),
        specialty: String(body.specialty).trim(),
        experience: String(body.experience || '4 yrs').trim(),
        certifications: String(body.certifications || 'Certified Coach').trim(),
        bio: String(body.bio || '').trim(),
      };
      db.trainers.push(trainer);
      writeDb(db);
      sendJson(res, 201, trainer);
      return;
    }

    const trainerParams = matchPath(pathname, '/api/trainers/:id');
    if (trainerParams && req.method === 'DELETE') {
      if (!requireAdmin(req, res)) return;
      const db = readDb();
      const next = db.trainers.filter((t) => t.id !== trainerParams.id);
      if (next.length === db.trainers.length) {
        sendJson(res, 404, { error: 'Trainer not found.' });
        return;
      }
      db.trainers = next;
      writeDb(db);
      sendJson(res, 200, { deleted: true });
      return;
    }

    // Members
    if (req.method === 'GET' && pathname === '/api/members') {
      if (!requireAdmin(req, res)) return;
      const db = readDb();
      sendJson(res, 200, db.members);
      return;
    }

    // Public member signup or Admin member add
    if (req.method === 'POST' && (pathname === '/api/members' || pathname === '/api/members/join')) {
      if (pathname === '/api/members' && !requireAdmin(req, res)) return;
      const body = await parseBody(req);
      if (!body.name || !body.email || !body.phone) {
        sendJson(res, 400, { error: 'Name, email, and phone are required.' });
        return;
      }
      const db = readDb();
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
      writeDb(db);
      sendJson(res, 201, member);
      return;
    }

    const memberParams = matchPath(pathname, '/api/members/:id');
    if (memberParams && req.method === 'PATCH') {
      if (!requireAdmin(req, res)) return;
      const body = await parseBody(req);
      const db = readDb();
      const idx = db.members.findIndex((m) => m.id === memberParams.id);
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
      writeDb(db);
      sendJson(res, 200, updated);
      return;
    }

    if (memberParams && req.method === 'DELETE') {
      if (!requireAdmin(req, res)) return;
      const db = readDb();
      const next = db.members.filter((m) => m.id !== memberParams.id);
      if (next.length === db.members.length) {
        sendJson(res, 404, { error: 'Member not found.' });
        return;
      }
      db.members = next;
      writeDb(db);
      sendJson(res, 200, { deleted: true });
      return;
    }

    // Inquiries / Free Trial Bookings
    if (req.method === 'GET' && pathname === '/api/inquiries') {
      if (!requireAdmin(req, res)) return;
      const db = readDb();
      sendJson(res, 200, [...db.inquiries].reverse());
      return;
    }

    if (req.method === 'POST' && pathname === '/api/inquiries') {
      const body = await parseBody(req);
      if (!body.name || !body.phone) {
        sendJson(res, 400, { error: 'Name and phone number are required.' });
        return;
      }
      const db = readDb();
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
      writeDb(db);
      sendJson(res, 201, inquiry);
      return;
    }

    const inquiryParams = matchPath(pathname, '/api/inquiries/:id');
    if (inquiryParams && req.method === 'PATCH') {
      if (!requireAdmin(req, res)) return;
      const body = await parseBody(req);
      const db = readDb();
      const idx = db.inquiries.findIndex((i) => i.id === inquiryParams.id);
      if (idx === -1) {
        sendJson(res, 404, { error: 'Inquiry not found.' });
        return;
      }
      db.inquiries[idx] = {
        ...db.inquiries[idx],
        ...body,
        id: db.inquiries[idx].id,
      };
      writeDb(db);
      sendJson(res, 200, db.inquiries[idx]);
      return;
    }

    if (inquiryParams && req.method === 'DELETE') {
      if (!requireAdmin(req, res)) return;
      const db = readDb();
      const next = db.inquiries.filter((i) => i.id !== inquiryParams.id);
      if (next.length === db.inquiries.length) {
        sendJson(res, 404, { error: 'Inquiry not found.' });
        return;
      }
      db.inquiries = next;
      writeDb(db);
      sendJson(res, 200, { deleted: true });
      return;
    }

    // Transformations Gallery
    if (req.method === 'GET' && pathname === '/api/transformations') {
      const db = readDb();
      sendJson(res, 200, db.transformations || []);
      return;
    }

    if (req.method === 'POST' && pathname === '/api/transformations') {
      if (!requireAdmin(req, res)) return;
      const body = await parseBody(req);
      if (!body.name || !body.result) {
        sendJson(res, 400, { error: 'Member name and transformation result are required.' });
        return;
      }
      const db = readDb();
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
      writeDb(db);
      sendJson(res, 201, item);
      return;
    }

    const trfParams = matchPath(pathname, '/api/transformations/:id');
    if (trfParams && req.method === 'DELETE') {
      if (!requireAdmin(req, res)) return;
      const db = readDb();
      const current = db.transformations || [];
      const next = current.filter((t) => t.id !== trfParams.id);
      if (next.length === current.length) {
        sendJson(res, 404, { error: 'Transformation entry not found.' });
        return;
      }
      db.transformations = next;
      writeDb(db);
      sendJson(res, 200, { deleted: true });
      return;
    }

    // Gym Info update (Admin)
    if (req.method === 'PUT' && pathname === '/api/gym-info') {
      if (!requireAdmin(req, res)) return;
      const body = await parseBody(req);
      const db = readDb();
      db.gymInfo = { ...db.gymInfo, ...body };
      writeDb(db);
      sendJson(res, 200, db.gymInfo);
      return;
    }

    sendJson(res, 404, { error: `Route not found: ${req.method} ${pathname}` });
  } catch (error) {
    const status = error.message === 'Invalid JSON body' ? 400 : 500;
    sendJson(res, status, { error: error.message || 'Internal server error' });
  }
});

ensureDb();
server.listen(PORT, () => {
  console.log(`LowKey Support Fitness API listening on http://localhost:${PORT}`);
});
