import { getCurrentAdmin, login } from '../controllers/authController.js';
import {
  createPlan,
  createProgram,
  createTrainer,
  createTransformation,
  deleteFromCollection,
  listCollection,
  updatePlan,
  updateProgram,
} from '../controllers/catalogController.js';
import {
  createInquiry,
  deleteInquiry,
  listInquiries,
  updateInquiry,
} from '../controllers/inquiryController.js';
import {
  createMember,
  deleteMember,
  listMembers,
  updateMember,
} from '../controllers/memberController.js';
import {
  getDashboard,
  getHealth,
  getOverview,
  updateGymInfo,
} from '../controllers/overviewController.js';
import { getInstagramFeed } from '../controllers/instagramController.js';
import { sendJson } from '../middleware/http.js';
import { matchPath } from '../utils/pathMatch.js';

export async function handleApiRequest(req, res) {
  if (req.method === 'OPTIONS') {
    sendJson(res, 204, {});
    return;
  }

  const url = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`);
  const { pathname } = url;

  try {
    // Health & Overview
    if (req.method === 'GET' && pathname === '/api/health') return await getHealth(req, res);
    if (req.method === 'GET' && pathname === '/api/overview') return await getOverview(req, res);
    if (req.method === 'GET' && pathname === '/api/dashboard') return await getDashboard(req, res);
    if (req.method === 'GET' && pathname === '/api/instagram') return await getInstagramFeed(req, res, url);
    if (req.method === 'PUT' && pathname === '/api/gym-info') return await updateGymInfo(req, res);

    // Auth
    if (req.method === 'POST' && pathname === '/api/auth/login') return await login(req, res);
    if (req.method === 'GET' && pathname === '/api/auth/me') return await getCurrentAdmin(req, res);

    // Plans
    if (req.method === 'GET' && pathname === '/api/plans') return await listCollection(req, res, 'plans');
    if (req.method === 'POST' && pathname === '/api/plans') return await createPlan(req, res);
    const planParams = matchPath(pathname, '/api/plans/:id');
    if (planParams && req.method === 'PUT') return await updatePlan(req, res, planParams.id);
    if (planParams && req.method === 'DELETE') {
      return await deleteFromCollection(req, res, 'plans', planParams.id, 'Plan');
    }

    // Programs
    if (req.method === 'GET' && pathname === '/api/programs') return await listCollection(req, res, 'programs');
    if (req.method === 'POST' && pathname === '/api/programs') return await createProgram(req, res);
    const progParams = matchPath(pathname, '/api/programs/:id');
    if (progParams && req.method === 'PUT') return await updateProgram(req, res, progParams.id);
    if (progParams && req.method === 'DELETE') {
      return await deleteFromCollection(req, res, 'programs', progParams.id, 'Program');
    }

    // Trainers
    if (req.method === 'GET' && pathname === '/api/trainers') return await listCollection(req, res, 'trainers');
    if (req.method === 'POST' && pathname === '/api/trainers') return await createTrainer(req, res);
    const trainerParams = matchPath(pathname, '/api/trainers/:id');
    if (trainerParams && req.method === 'DELETE') {
      return await deleteFromCollection(req, res, 'trainers', trainerParams.id, 'Trainer');
    }

    // Transformations
    if (req.method === 'GET' && pathname === '/api/transformations') {
      return await listCollection(req, res, 'transformations');
    }
    if (req.method === 'POST' && pathname === '/api/transformations') {
      return await createTransformation(req, res);
    }
    const trfParams = matchPath(pathname, '/api/transformations/:id');
    if (trfParams && req.method === 'DELETE') {
      return await deleteFromCollection(req, res, 'transformations', trfParams.id, 'Transformation entry');
    }

    // Members
    if (req.method === 'GET' && pathname === '/api/members') return await listMembers(req, res);
    if (req.method === 'POST' && pathname === '/api/members') {
      return await createMember(req, res, { publicSignup: false });
    }
    if (req.method === 'POST' && pathname === '/api/members/join') {
      return await createMember(req, res, { publicSignup: true });
    }
    const memberParams = matchPath(pathname, '/api/members/:id');
    if (memberParams && req.method === 'PATCH') return await updateMember(req, res, memberParams.id);
    if (memberParams && req.method === 'DELETE') return await deleteMember(req, res, memberParams.id);

    // Inquiries / Free Trial Leads
    if (req.method === 'GET' && pathname === '/api/inquiries') return await listInquiries(req, res);
    if (req.method === 'POST' && pathname === '/api/inquiries') return await createInquiry(req, res);
    const inquiryParams = matchPath(pathname, '/api/inquiries/:id');
    if (inquiryParams && req.method === 'PATCH') return await updateInquiry(req, res, inquiryParams.id);
    if (inquiryParams && req.method === 'DELETE') return await deleteInquiry(req, res, inquiryParams.id);

    sendJson(res, 404, { error: `Route not found: ${req.method} ${pathname}` });
  } catch (error) {
    const status = error.message === 'Invalid JSON body' ? 400 : 500;
    sendJson(res, status, { error: error.message || 'Internal server error' });
  }
}
