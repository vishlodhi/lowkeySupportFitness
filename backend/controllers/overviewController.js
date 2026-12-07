import { requireAdmin } from '../middleware/auth.js';
import { parseBody, sendJson } from '../middleware/http.js';
import { readDb, writeDb } from '../models/index.js';

export async function getHealth(_req, res) {
  sendJson(res, 200, {
    status: 'ok',
    service: 'LowKey Support Fitness API',
    timestamp: new Date().toISOString(),
  });
}

export async function getOverview(_req, res) {
  const db = await readDb();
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
}

export async function getDashboard(req, res) {
  if (!requireAdmin(req, res)) return;
  const db = await readDb();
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
}

export async function updateGymInfo(req, res) {
  if (!requireAdmin(req, res)) return;
  const body = await parseBody(req);
  const db = await readDb();
  db.gymInfo = { ...db.gymInfo, ...body };
  await writeDb(db);
  sendJson(res, 200, db.gymInfo);
}
