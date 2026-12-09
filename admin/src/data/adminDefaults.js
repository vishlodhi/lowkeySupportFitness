export const ADMIN_TABS = [
  { id: 'overview', label: 'Overview', title: 'Gym Operations Overview' },
  { id: 'inquiries', label: 'Trial Leads', title: 'Trial Requests & Leads' },
  { id: 'members', label: 'Members', title: 'Active & Paused Members' },
  { id: 'programs', label: 'Programs', title: 'Training Programs' },
  { id: 'transformations', label: 'Transformations', title: 'Transformation Gallery' },
  { id: 'studio', label: 'Studio & Plans', title: 'Studio Info & Pricing' },
];

export const INQUIRY_STATUSES = ['new', 'contacted', 'converted', 'archived'];

export const PROGRAM_CATEGORIES = ['Strength', 'Metabolic', 'Mobility', 'Transformation'];

export function createDefaultMember(planId = 'plan_support_pro') {
  return {
    name: '',
    email: '',
    phone: '',
    planId,
    billingCycle: 'monthly',
    goal: '',
  };
}

export function createDefaultProgram() {
  return {
    title: '',
    category: 'Strength',
    level: 'All Levels',
    duration: '50 min',
    schedule: 'Mon / Wed / Fri • 7:00 AM',
    coach: 'Vishal Lodhi',
    capacity: 15,
    summary: '',
  };
}

export function createDefaultTransformation() {
  return {
    name: '',
    result: '',
    timeframe: '16 Weeks',
    plan: 'Support Pro',
    story: '',
    image: '',
  };
}
