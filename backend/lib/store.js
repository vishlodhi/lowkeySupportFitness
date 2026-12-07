import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DATA_DIR = path.join(__dirname, 'data');
const DB_PATH = path.join(DATA_DIR, 'db.json');

export function hashPassword(password, salt = crypto.randomBytes(16).toString('hex')) {
  const hash = crypto.pbkdf2Sync(password, salt, 10000, 64, 'sha512').toString('hex');
  return `${salt}:${hash}`;
}

export function verifyPassword(password, stored) {
  const [salt, originalHash] = String(stored || '').split(':');
  if (!salt || !originalHash) return false;
  const hash = crypto.pbkdf2Sync(password, salt, 10000, 64, 'sha512').toString('hex');
  return crypto.timingSafeEqual(Buffer.from(hash, 'hex'), Buffer.from(originalHash, 'hex'));
}

function createInitialData() {
  return {
    gymInfo: {
      name: 'LowKey Support Fitness',
      tagline: 'Quiet Strength. Unshakable Support.',
      address: 'Alambagh, Lucknow, Uttar Pradesh',
      phone: '+91 78440 86645',
      email: 'lowkeysupportfitness@gmail.com',
      hours: 'Mon–Sat: 5:30 AM – 10:30 PM | Sun: 7:00 AM – 2:00 PM',
    },
    admins: [
      {
        id: 'adm_1',
        name: 'Vishal Lodhi',
        email: 'vishallodhi@lowkeyfitness.com',
        role: 'Founder & Head Coach',
        passwordHash: hashPassword('vishal@933605'),
      },
    ],
    plans: [
      {
        id: 'plan_foundation',
        name: 'Foundation',
        badge: 'Start Strong',
        monthlyPrice: 2499,
        annualPrice: 21999,
        description: 'Full access to calibrated strength floor, conditioning turf, and locker lounges.',
        features: [
          'Unlimited gym floor & turf access (5:30 AM – 10:30 PM)',
          'Initial InBody composition & movement screen',
          '2 group conditioning sessions per week',
          'Steam room & recovery zone access',
        ],
        popular: false,
      },
      {
        id: 'plan_support_pro',
        name: 'Support Pro',
        badge: 'Most Popular',
        monthlyPrice: 4499,
        annualPrice: 39999,
        description: 'Structured progressive overload coaching, unlimited classes, and bi-weekly check-ins.',
        features: [
          'Everything in Foundation',
          'Unlimited HIIT, Mobility & Kettlebell classes',
          'Custom 8-week strength block updated every cycle',
          'Bi-weekly nutrition & habit check-in with coach',
          'Guest pass (2 per month)',
        ],
        popular: true,
      },
      {
        id: 'plan_elite',
        name: '1-on-1 Elite',
        badge: 'Total Transformation',
        monthlyPrice: 9999,
        annualPrice: 89999,
        description: 'Dedicated personal coach, tailored macro plan, and private recovery programming.',
        features: [
          '12 private 1-on-1 coaching sessions / month',
          'Daily form video feedback & WhatsApp coach support',
          'Personalized meal architecture & supplement guide',
          'Priority slot booking & dedicated locker',
        ],
        popular: false,
      },
    ],
    programs: [
      {
        id: 'prog_1',
        title: 'Barbell & Hypertrophy',
        category: 'Strength',
        level: 'All Levels',
        duration: '60 min',
        schedule: 'Mon / Wed / Fri • 6:30 AM & 6:30 PM',
        coach: 'Vishal Lodhi',
        capacity: 14,
        enrolled: 11,
        summary: 'Compound lifts, tempo control, and progressive overload tracked cycle by cycle.',
      },
      {
        id: 'prog_2',
        title: 'Engine Conditioning',
        category: 'Metabolic',
        level: 'Intermediate',
        duration: '45 min',
        schedule: 'Tue / Thu / Sat • 7:00 AM & 7:15 PM',
        coach: 'Vimal Maurya',
        capacity: 16,
        enrolled: 14,
        summary: 'Sled pushes, SkiErg intervals, and rowers built to spike VO2 max without joint burnout.',
      },
      {
        id: 'prog_3',
        title: 'Kettlebell & Mobility Lab',
        category: 'Mobility',
        level: 'Beginner Friendly',
        duration: '50 min',
        schedule: 'Tue / Thu / Sun • 8:30 AM',
        coach: 'Ashish Nigam',
        capacity: 12,
        enrolled: 9,
        summary: 'Bulletproof hips, thoracic spine, and shoulders while building rotational core strength.',
      },
      {
        id: 'prog_4',
        title: 'Athletic Fat-Loss Camp',
        category: 'Transformation',
        level: 'All Levels',
        duration: '55 min',
        schedule: 'Mon–Fri • 7:30 AM & 8:00 PM',
        coach: 'Pooja Singh',
        capacity: 18,
        enrolled: 15,
        summary: 'High-accountability resistance circuits paired with realistic high-protein Indian meal prep.',
      },
    ],
    trainers: [
      {
        id: 'tr_1',
        name: 'Vishal Lodhi',
        photo: '/images/coach-vishal.jpg',
        specialty: 'Founder • Strength & Powerlifting',
        experience: '9 yrs',
        certifications: 'CSCS, Level 2 Strength Coach • Alambagh, Lucknow',
        bio: 'Founder at LowKey Support Fitness Lucknow focused on pain-free squat, bench, and deadlift mechanics.',
      },
      {
        id: 'tr_2',
        name: 'Vimal Maurya',
        photo: '/images/coach-vimal.jpg',
        specialty: 'Metabolic Conditioning & Athletics',
        experience: '7 yrs',
        certifications: 'ACE CPT, Conditioning Specialist • Lucknow',
        bio: 'Builds relentless cardiovascular endurance and work capacity for busy professionals in Lucknow.',
      },
      {
        id: 'tr_3',
        name: 'Ashish Nigam',
        photo: '/images/coach-ashish.jpg',
        specialty: 'Mobility, Rehab & Kettlebells',
        experience: '6 yrs',
        certifications: 'SFG I, FRCms Mobility Specialist • Lucknow',
        bio: 'Helps desk-bound lifters at our Alambagh studio unlock stiffness, fix posture, and move powerfully.',
      },
      {
        id: 'tr_4',
        name: 'Pooja Singh',
        photo: '',
        specialty: 'Body Recomposition & Nutrition',
        experience: '8 yrs',
        certifications: 'NASM CPT, Sports Nutritionist • Lucknow',
        bio: 'Specializes in sustainable fat loss with practical home-cooked Indian nutrition plans.',
      },
    ],
    members: [
      {
        id: 'mem_101',
        name: 'Aarav Sharma',
        email: 'aarav.sharma@example.com',
        phone: '+91 98201 11223',
        planId: 'plan_support_pro',
        planName: 'Support Pro',
        billingCycle: 'monthly',
        status: 'active',
        goal: 'Lean Muscle & Strength',
        joinedAt: '2026-10-12',
      },
      {
        id: 'mem_102',
        name: 'Neha Malhotra',
        email: 'neha.m@example.com',
        phone: '+91 98765 43210',
        planId: 'plan_elite',
        planName: '1-on-1 Elite',
        billingCycle: 'monthly',
        status: 'active',
        goal: 'Fat Loss & Energy',
        joinedAt: '2026-11-03',
      },
      {
        id: 'mem_103',
        name: 'Rohan Nair',
        email: 'rohan.nair@example.com',
        phone: '+91 99102 88412',
        planId: 'plan_foundation',
        planName: 'Foundation',
        billingCycle: 'annual',
        status: 'active',
        goal: 'General Fitness',
        joinedAt: '2026-09-20',
      },
      {
        id: 'mem_104',
        name: 'Simran Gill',
        email: 'simran.g@example.com',
        phone: '+91 97114 55901',
        planId: 'plan_support_pro',
        planName: 'Support Pro',
        billingCycle: 'monthly',
        status: 'paused',
        goal: 'Mobility & Core',
        joinedAt: '2026-08-14',
      },
    ],
    inquiries: [
      {
        id: 'inq_201',
        name: 'Karan Bedi',
        email: 'karan.bedi@example.com',
        phone: '+91 98180 77341',
        interest: 'Support Pro — Free Trial',
        preferredSlot: 'Morning (6:00 AM – 9:00 AM)',
        goal: 'Drop 8 kg and fix lower back stiffness',
        status: 'new',
        createdAt: '2026-12-06T09:15:00.000Z',
      },
      {
        id: 'inq_202',
        name: 'Pooja Deshmukh',
        email: 'pooja.d@example.com',
        phone: '+91 99581 22019',
        interest: '1-on-1 Elite',
        preferredSlot: 'Evening (6:00 PM – 9:00 PM)',
        goal: 'Strength training beginner coaching',
        status: 'contacted',
        createdAt: '2026-12-05T17:40:00.000Z',
      },
    ],
    transformations: [
      {
        id: 'trf_1',
        name: 'Vishal Lodhi',
        result: '-21 kg Fat Loss',
        timeframe: '24 Weeks',
        plan: 'Strength & Recomp',
        story: 'Consistent barbell training, daily step goals, and practical high-protein home meals at Alambagh studio.',
        image: '/images/transformation-vishal.jpg',
        createdAt: '2026-11-20',
      },
      {
        id: 'trf_2',
        name: 'Vishal Lodhi',
        result: 'Lifestyle & Posture Reset',
        timeframe: '24 Weeks',
        plan: 'LowKey Coaching',
        story: 'Sustainable fat loss that transformed energy, confidence, and everyday fitness without crash dieting.',
        image: '/images/transformation-vishal-2.jpg',
        createdAt: '2026-11-24',
      },
      {
        id: 'trf_3',
        name: 'Vishal Lodhi',
        result: 'Muscle Definition & Conditioning',
        timeframe: '24 Weeks',
        plan: 'Barbell & Conditioning',
        story: 'Built lean upper-body strength and athletic conditioning without starving or marathon cardio.',
        image: '/images/transformation-vishal-3.jpg',
        createdAt: '2026-11-28',
      },
    ],
  };
}

export function ensureDb() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(DB_PATH)) {
    const initial = createInitialData();
    fs.writeFileSync(DB_PATH, JSON.stringify(initial, null, 2), 'utf8');
  }
}

export function readDb() {
  ensureDb();
  const raw = fs.readFileSync(DB_PATH, 'utf8');
  return JSON.parse(raw);
}

export function writeDb(data) {
  ensureDb();
  fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2), 'utf8');
}

export function generateId(prefix) {
  return `${prefix}_${crypto.randomBytes(4).toString('hex')}`;
}
