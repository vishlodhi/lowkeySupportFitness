import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { getMongoDb } from '../config/db.js';
import { hashPassword } from '../utils/crypto.js';
import { AdminModel } from './Admin.js';
import { GymInfoModel } from './GymInfo.js';
import { InquiryModel } from './Inquiry.js';
import { MemberModel } from './Member.js';
import { PlanModel } from './Plan.js';
import { ProgramModel } from './Program.js';
import { TrainerModel } from './Trainer.js';
import { TransformationModel } from './Transformation.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DATA_DIR = path.resolve(__dirname, '../lib/data');
const DB_PATH = path.join(DATA_DIR, 'db.json');

export const COLLECTION_MODELS = {
  admins: AdminModel,
  plans: PlanModel,
  programs: ProgramModel,
  trainers: TrainerModel,
  members: MemberModel,
  inquiries: InquiryModel,
  transformations: TransformationModel,
};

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
    plans: [],
    programs: [],
    trainers: [],
    members: [],
    inquiries: [],
    transformations: [],
  };
}

function readJsonFile() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(DB_PATH)) {
    const initial = createInitialData();
    fs.writeFileSync(DB_PATH, JSON.stringify(initial, null, 2), 'utf8');
    return initial;
  }
  return JSON.parse(fs.readFileSync(DB_PATH, 'utf8'));
}

function writeJsonFile(data) {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2), 'utf8');
}

export async function ensureDb() {
  const seed = readJsonFile();
  const db = await getMongoDb();
  if (!db) return;

  await GymInfoModel.seedIfEmpty(seed.gymInfo);
  await Promise.all(
    Object.entries(COLLECTION_MODELS).map(([key, model]) => model.seedIfEmpty(seed[key])),
  );
}

export async function readDb() {
  const db = await getMongoDb();
  if (!db) return readJsonFile();

  const keys = Object.keys(COLLECTION_MODELS);
  const [gymInfo, ...lists] = await Promise.all([
    GymInfoModel.get(),
    ...keys.map((key) => COLLECTION_MODELS[key].findAll()),
  ]);

  const result = {
    gymInfo: gymInfo || createInitialData().gymInfo,
  };
  keys.forEach((key, idx) => {
    result[key] = lists[idx] || [];
  });
  return result;
}

export async function writeDb(data) {
  writeJsonFile(data);
  const db = await getMongoDb();
  if (!db) return;

  await GymInfoModel.save(data.gymInfo);
  await Promise.all(
    Object.entries(COLLECTION_MODELS).map(([key, model]) =>
      model.replaceAll(Array.isArray(data[key]) ? data[key] : []),
    ),
  );
}

export {
  AdminModel,
  GymInfoModel,
  InquiryModel,
  MemberModel,
  PlanModel,
  ProgramModel,
  TrainerModel,
  TransformationModel,
};
