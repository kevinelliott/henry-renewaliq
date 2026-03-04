'use client';

import { useState, useEffect } from 'react';
import { Subscription, Category, BillingCycle, SubscriptionStatus } from '@/lib/types';
import { generateId } from '@/lib/data';
import { useSubscriptions } from './SubscriptionStore';

const CATEGORIES: Category[] = [
  'SaaS Tools',
  'Cloud Infrastructure',
  'Professional Services',
  'Office & HR',
  'Marketing',
  'Security',
  'Development',
];

const BILLING_CYCLES: { value: BillingCycle; label: string }[] = [
  { value: 'monthly', label: 'Monthly' },
  { value: 'annual', label: 'Annual' },
  { value: 'multi-year', label: 'Multi-year' },
  { value: 'one-time', label: 'One-time' },
];

const STATUSES: SubscriptionStatus[] = ['active', 'reviewing', 'paused', 'cancelled'];

interface Props {
  initial?: Subscription | null;
  onClose: () => void;
}

export function SubscriptionModal({ initial, onClose }: Props) {
  const { upsert } = useSubscriptions();
  const today = new Date().toISOString().split('T')[0];

  const [form, setForm] = useState<Omit<Subscription, 'id' | 'createdAt'>>({
    name: '',
    vendor: '',
    category: 'SaaS Tools',
    monthlyCost: 0,
    billingCycle: 'monthly',
    renewalDate: today,
    autoRenews: true,
    status: 'active',
    notes: '',
    lastReviewed: today,
  });

  useEffect(() => {
    if (initial) {
      const { id, createdAt, ...rest } = initial;
      setForm(rest);
    }
  }, [initial]);

  function set(key: string, value: unknown) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  function save() {
    if (!form.name.trim()) return;
    upsert({
      ...form,
      id: initial?.id ?? generateId(),
      createdAt: initial?.createdAt ?? new Date().toISOString(),
      lastReviewed: today,
    });
    onClose();
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ background: 'rgba(0,0,0,0.7)' }}
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg rounded-xl border p-6 overflow-y-auto max-h-[90vh]"
        style={{ background: '#1a1a22', borderColor: '#2a2a35' }}
        onClick={(e) => e.stopPropagation()}
      >
        <h2 className="text-lg font-bold mb-5" style={{ color: '#f0f0f5' }}>
          {initial ? 'Edit Subscription' : 'Add Subscription'}
        </h2>

        <div className="flex flex-col gap-4">
          <Row label="Name*">
            <Input value={form.name} onChange={(v) => set('name', v)} placeholder="Slack Business+" />
          </Row>
          <Row label="Vendor">
            <Input value={form.vendor} onChange={(v) => set('vendor', v)} placeholder="Salesforce" />
          </Row>
          <Row label="Category">
            <Select value={form.category} onChange={(v) => set('category', v)} options={CATEGORIES} />
          </Row>
          <Row label="Monthly Cost ($)">
            <Input
              type="number"
              value={String(form.monthlyCost)}
              onChange={(v) => set('monthlyCost', parseFloat(v) || 0)}
            />
          </Row>
          <Row label="Billing Cycle">
            <Select
              value={form.billingCycle}
              onChange={(v) => set('billingCycle', v)}
              options={BILLING_CYCLES.map((b) => b.value)}
              labels={BILLING_CYCLES.reduce((acc, b) => ({ ...acc, [b.value]: b.label }), {})}
            />
          </Row>
          <Row label="Renewal Date">
            <Input type="date" value={form.renewalDate} onChange={(v) => set('renewalDate', v)} />
          </Row>
          <Row label="Status">
            <Select
              value={form.status}
              onChange={(v) => set('status', v)}
              options={STATUSES}
            />
          </Row>
          <Row label="Auto-renews">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={form.autoRenews}
                onChange={(e) => set('autoRenews', e.target.checked)}
                className="w-4 h-4 accent-violet-500"
              />
              <span className="text-sm" style={{ color: '#aaa' }}>Yes</span>
            </label>
          </Row>
          <Row label="Notes">
            <textarea
              value={form.notes}
              onChange={(e) => set('notes', e.target.value)}
              rows={2}
              className="w-full rounded-lg px-3 py-2 text-sm outline-none resize-none"
              style={{ background: '#0f0f13', border: '1px solid #2a2a35', color: '#f0f0f5' }}
            />
          </Row>
        </div>

        <div className="flex gap-3 mt-6 justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-lg text-sm"
            style={{ background: '#2a2a35', color: '#aaa' }}
          >
            Cancel
          </button>
          <button
            onClick={save}
            className="px-4 py-2 rounded-lg text-sm font-semibold"
            style={{ background: '#7c3aed', color: '#fff' }}
          >
            {initial ? 'Save Changes' : 'Add Subscription'}
          </button>
        </div>
      </div>
    </div>
  );
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-1">
      <label className="text-xs font-medium" style={{ color: '#888' }}>{label}</label>
      {children}
    </div>
  );
}

function Input({
  value,
  onChange,
  placeholder,
  type = 'text',
}: {
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  type?: string;
}) {
  return (
    <input
      type={type}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      className="w-full rounded-lg px-3 py-2 text-sm outline-none"
      style={{ background: '#0f0f13', border: '1px solid #2a2a35', color: '#f0f0f5' }}
    />
  );
}

function Select({
  value,
  onChange,
  options,
  labels,
}: {
  value: string;
  onChange: (v: string) => void;
  options: string[];
  labels?: Record<string, string>;
}) {
  return (
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="w-full rounded-lg px-3 py-2 text-sm outline-none capitalize"
      style={{ background: '#0f0f13', border: '1px solid #2a2a35', color: '#f0f0f5' }}
    >
      {options.map((o) => (
        <option key={o} value={o}>
          {labels ? labels[o] : o}
        </option>
      ))}
    </select>
  );
}
