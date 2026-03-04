import { Subscription } from './types';

const today = new Date();
const addDays = (d: number) => {
  const dt = new Date(today);
  dt.setDate(dt.getDate() + d);
  return dt.toISOString().split('T')[0];
};
const subDays = (d: number) => addDays(-d);

export const SAMPLE_SUBSCRIPTIONS: Subscription[] = [
  {
    id: '1',
    name: 'AWS Production',
    vendor: 'Amazon',
    category: 'Cloud Infrastructure',
    monthlyCost: 1240,
    billingCycle: 'monthly',
    renewalDate: addDays(4),
    autoRenews: true,
    status: 'active',
    notes: 'Main production infra — EC2, RDS, S3. Review reserved instances.',
    lastReviewed: subDays(180),
    createdAt: subDays(365),
  },
  {
    id: '2',
    name: 'Slack Business+',
    vendor: 'Salesforce (Slack)',
    category: 'SaaS Tools',
    monthlyCost: 750,
    billingCycle: 'annual',
    renewalDate: addDays(12),
    autoRenews: true,
    status: 'reviewing',
    notes: 'Team of 50 users. Evaluate Teams migration.',
    lastReviewed: subDays(30),
    createdAt: subDays(730),
  },
  {
    id: '3',
    name: 'GitHub Enterprise',
    vendor: 'GitHub (Microsoft)',
    category: 'Development',
    monthlyCost: 418,
    billingCycle: 'annual',
    renewalDate: addDays(22),
    autoRenews: true,
    status: 'active',
    notes: '25 seats. Code scanning + Actions included.',
    lastReviewed: subDays(60),
    createdAt: subDays(400),
  },
  {
    id: '4',
    name: 'Figma Organization',
    vendor: 'Figma',
    category: 'SaaS Tools',
    monthlyCost: 540,
    billingCycle: 'annual',
    renewalDate: addDays(45),
    autoRenews: false,
    status: 'active',
    notes: '12 full seats. Design + Dev Mode.',
    lastReviewed: subDays(14),
    createdAt: subDays(500),
  },
  {
    id: '5',
    name: 'Salesforce CRM',
    vendor: 'Salesforce',
    category: 'SaaS Tools',
    monthlyCost: 2100,
    billingCycle: 'annual',
    renewalDate: addDays(67),
    autoRenews: true,
    status: 'active',
    notes: 'Enterprise plan. Sales + Service Cloud. Negotiate at renewal.',
    lastReviewed: subDays(90),
    createdAt: subDays(1000),
  },
  {
    id: '6',
    name: 'Notion Business',
    vendor: 'Notion Labs',
    category: 'SaaS Tools',
    monthlyCost: 160,
    billingCycle: 'annual',
    renewalDate: addDays(88),
    autoRenews: true,
    status: 'active',
    notes: '20 members. Company wiki.',
    lastReviewed: subDays(200),
    createdAt: subDays(300),
  },
  {
    id: '7',
    name: 'Datadog APM',
    vendor: 'Datadog',
    category: 'Cloud Infrastructure',
    monthlyCost: 890,
    billingCycle: 'monthly',
    renewalDate: addDays(2),
    autoRenews: true,
    status: 'active',
    notes: 'APM + logs + infrastructure. Usage has been climbing — review.',
    lastReviewed: subDays(240),
    createdAt: subDays(600),
  },
  {
    id: '8',
    name: 'Rippling HR',
    vendor: 'Rippling',
    category: 'Office & HR',
    monthlyCost: 1100,
    billingCycle: 'annual',
    renewalDate: addDays(130),
    autoRenews: true,
    status: 'active',
    notes: 'HR, payroll, and IT management.',
    lastReviewed: subDays(45),
    createdAt: subDays(800),
  },
  {
    id: '9',
    name: 'HubSpot Marketing Hub',
    vendor: 'HubSpot',
    category: 'Marketing',
    monthlyCost: 800,
    billingCycle: 'annual',
    renewalDate: addDays(155),
    autoRenews: false,
    status: 'reviewing',
    notes: 'Professional tier. Evaluate vs. Marketo.',
    lastReviewed: subDays(20),
    createdAt: subDays(550),
  },
  {
    id: '10',
    name: 'Okta SSO',
    vendor: 'Okta',
    category: 'Security',
    monthlyCost: 450,
    billingCycle: 'annual',
    renewalDate: addDays(200),
    autoRenews: true,
    status: 'active',
    notes: 'Identity + access management. 50 users.',
    lastReviewed: subDays(10),
    createdAt: subDays(700),
  },
  {
    id: '11',
    name: 'Zoom Business',
    vendor: 'Zoom',
    category: 'SaaS Tools',
    monthlyCost: 200,
    billingCycle: 'annual',
    renewalDate: subDays(15),
    autoRenews: true,
    status: 'paused',
    notes: 'Already auto-renewed last month. Evaluate against Google Meet.',
    lastReviewed: subDays(220),
    createdAt: subDays(900),
  },
  {
    id: '12',
    name: 'Legal Counsel Retainer',
    vendor: 'Morrison & Foerster',
    category: 'Professional Services',
    monthlyCost: 3000,
    billingCycle: 'monthly',
    renewalDate: addDays(6),
    autoRenews: true,
    status: 'active',
    notes: 'Monthly retainer. IP + contracts work.',
    lastReviewed: subDays(30),
    createdAt: subDays(400),
  },
];

const STORAGE_KEY = 'renewaliq_subscriptions';

export function getSubscriptions(): Subscription[] {
  if (typeof window === 'undefined') return SAMPLE_SUBSCRIPTIONS;
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(SAMPLE_SUBSCRIPTIONS));
    return SAMPLE_SUBSCRIPTIONS;
  }
  return JSON.parse(raw);
}

export function saveSubscriptions(subs: Subscription[]): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(subs));
}

export function upsertSubscription(sub: Subscription): Subscription[] {
  const subs = getSubscriptions();
  const idx = subs.findIndex((s) => s.id === sub.id);
  if (idx >= 0) {
    subs[idx] = sub;
  } else {
    subs.unshift(sub);
  }
  saveSubscriptions(subs);
  return subs;
}

export function deleteSubscription(id: string): Subscription[] {
  const subs = getSubscriptions().filter((s) => s.id !== id);
  saveSubscriptions(subs);
  return subs;
}

export function daysUntilRenewal(renewalDate: string): number {
  const now = new Date();
  now.setHours(0, 0, 0, 0);
  const rd = new Date(renewalDate);
  rd.setHours(0, 0, 0, 0);
  return Math.round((rd.getTime() - now.getTime()) / 86400000);
}

export function annualCost(sub: Subscription): number {
  return sub.monthlyCost * 12;
}

export function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).slice(2);
}
