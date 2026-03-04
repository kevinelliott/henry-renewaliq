export type BillingCycle = 'monthly' | 'annual' | 'multi-year' | 'one-time';
export type SubscriptionStatus = 'active' | 'cancelled' | 'reviewing' | 'paused';
export type Category =
  | 'SaaS Tools'
  | 'Cloud Infrastructure'
  | 'Professional Services'
  | 'Office & HR'
  | 'Marketing'
  | 'Security'
  | 'Development';

export interface Subscription {
  id: string;
  name: string;
  vendor: string;
  category: Category;
  monthlyCost: number; // always stored as monthly equivalent
  billingCycle: BillingCycle;
  renewalDate: string; // ISO date string
  autoRenews: boolean;
  status: SubscriptionStatus;
  notes: string;
  lastReviewed: string; // ISO date string
  createdAt: string;
}
