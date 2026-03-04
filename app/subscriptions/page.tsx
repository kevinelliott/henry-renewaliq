'use client';

import { useState, useMemo } from 'react';
import { SubscriptionProvider, useSubscriptions } from '@/components/SubscriptionStore';
import { SubscriptionModal } from '@/components/SubscriptionModal';
import { UrgencyBadge, StatusBadge } from '@/components/UrgencyBadge';
import { daysUntilRenewal, annualCost } from '@/lib/data';
import { Subscription, Category } from '@/lib/types';

const CATEGORIES: (Category | 'All')[] = [
  'All',
  'SaaS Tools',
  'Cloud Infrastructure',
  'Professional Services',
  'Office & HR',
  'Marketing',
  'Security',
  'Development',
];

type SortKey = 'renewalDate' | 'monthlyCost' | 'name' | 'lastReviewed';

export default function SubscriptionsPage() {
  return (
    <SubscriptionProvider>
      <SubscriptionList />
    </SubscriptionProvider>
  );
}

function SubscriptionList() {
  const { subscriptions, remove } = useSubscriptions();
  const [editing, setEditing] = useState<Subscription | null | undefined>(undefined);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<Category | 'All'>('All');
  const [sort, setSort] = useState<SortKey>('renewalDate');
  const [sortDir, setSortDir] = useState<1 | -1>(1);
  const [showCancelled, setShowCancelled] = useState(false);

  const filtered = useMemo(() => {
    let list = subscriptions;
    if (!showCancelled) list = list.filter((s) => s.status !== 'cancelled');
    if (category !== 'All') list = list.filter((s) => s.category === category);
    if (search) {
      const q = search.toLowerCase();
      list = list.filter(
        (s) =>
          s.name.toLowerCase().includes(q) ||
          s.vendor.toLowerCase().includes(q) ||
          s.category.toLowerCase().includes(q)
      );
    }
    list = [...list].sort((a, b) => {
      if (sort === 'renewalDate') {
        return sortDir * (daysUntilRenewal(a.renewalDate) - daysUntilRenewal(b.renewalDate));
      }
      if (sort === 'monthlyCost') {
        return sortDir * (a.monthlyCost - b.monthlyCost);
      }
      if (sort === 'lastReviewed') {
        return sortDir * (new Date(a.lastReviewed).getTime() - new Date(b.lastReviewed).getTime());
      }
      return sortDir * a.name.localeCompare(b.name);
    });
    return list;
  }, [subscriptions, search, category, sort, sortDir, showCancelled]);

  const totalMonthly = filtered.reduce((sum, s) => sum + s.monthlyCost, 0);
  const totalAnnual = filtered.reduce((sum, s) => sum + annualCost(s), 0);

  function toggleSort(key: SortKey) {
    if (sort === key) setSortDir((d) => (d === 1 ? -1 : 1));
    else { setSort(key); setSortDir(1); }
  }

  function SortTh({ col, label }: { col: SortKey; label: string }) {
    const active = sort === col;
    return (
      <th
        className="text-left px-5 py-3 text-xs font-medium cursor-pointer select-none hover:opacity-80"
        style={{ color: active ? '#a78bfa' : '#666' }}
        onClick={() => toggleSort(col)}
      >
        {label} {active ? (sortDir === 1 ? '↑' : '↓') : ''}
      </th>
    );
  }

  return (
    <div className="p-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold" style={{ color: '#f0f0f5' }}>Subscriptions</h1>
          <p className="text-sm mt-1" style={{ color: '#888' }}>
            {filtered.length} subscriptions · ${totalMonthly.toLocaleString()}/mo · ${totalAnnual.toLocaleString()}/yr
          </p>
        </div>
        <button
          onClick={() => setEditing(null)}
          className="px-4 py-2 rounded-lg text-sm font-semibold"
          style={{ background: '#7c3aed', color: '#fff' }}
        >
          + Add New
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3 mb-5">
        <input
          type="text"
          placeholder="Search..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="rounded-lg px-3 py-2 text-sm outline-none"
          style={{ background: '#141418', border: '1px solid #2a2a35', color: '#f0f0f5', width: 200 }}
        />
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value as Category | 'All')}
          className="rounded-lg px-3 py-2 text-sm outline-none"
          style={{ background: '#141418', border: '1px solid #2a2a35', color: '#f0f0f5' }}
        >
          {CATEGORIES.map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>
        <label className="flex items-center gap-2 text-sm cursor-pointer" style={{ color: '#888' }}>
          <input
            type="checkbox"
            checked={showCancelled}
            onChange={(e) => setShowCancelled(e.target.checked)}
            className="accent-violet-500"
          />
          Show cancelled
        </label>
      </div>

      {/* Table */}
      <div className="rounded-xl border overflow-hidden" style={{ background: '#141418', borderColor: '#2a2a35' }}>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr style={{ borderBottom: '1px solid #2a2a35' }}>
                <SortTh col="name" label="Name" />
                <th className="text-left px-5 py-3 text-xs font-medium" style={{ color: '#666' }}>Category</th>
                <SortTh col="monthlyCost" label="Cost/mo" />
                <th className="text-left px-5 py-3 text-xs font-medium" style={{ color: '#666' }}>Annual</th>
                <SortTh col="renewalDate" label="Renews" />
                <th className="text-left px-5 py-3 text-xs font-medium" style={{ color: '#666' }}>Auto?</th>
                <th className="text-left px-5 py-3 text-xs font-medium" style={{ color: '#666' }}>Status</th>
                <SortTh col="lastReviewed" label="Reviewed" />
                <th className="px-5 py-3" />
              </tr>
            </thead>
            <tbody>
              {filtered.map((s) => (
                <tr
                  key={s.id}
                  className="border-t cursor-pointer hover:bg-white/5 transition-colors"
                  style={{ borderColor: '#2a2a35' }}
                  onClick={() => setEditing(s)}
                >
                  <td className="px-5 py-3">
                    <div className="font-medium" style={{ color: '#f0f0f5' }}>{s.name}</div>
                    <div className="text-xs mt-0.5" style={{ color: '#666' }}>{s.vendor}</div>
                  </td>
                  <td className="px-5 py-3 text-xs" style={{ color: '#888' }}>{s.category}</td>
                  <td className="px-5 py-3" style={{ color: '#aaa' }}>${s.monthlyCost.toLocaleString()}</td>
                  <td className="px-5 py-3" style={{ color: '#666' }}>${annualCost(s).toLocaleString()}</td>
                  <td className="px-5 py-3"><UrgencyBadge renewalDate={s.renewalDate} /></td>
                  <td className="px-5 py-3">
                    <span style={{ color: s.autoRenews ? '#f87171' : '#4ade80', fontSize: '0.75rem' }}>
                      {s.autoRenews ? '⚡ Yes' : '✓ No'}
                    </span>
                  </td>
                  <td className="px-5 py-3"><StatusBadge status={s.status} /></td>
                  <td className="px-5 py-3 text-xs" style={{ color: '#666' }}>
                    {new Date(s.lastReviewed).toLocaleDateString()}
                  </td>
                  <td className="px-5 py-3">
                    <div className="flex gap-2">
                      <button
                        onClick={(e) => { e.stopPropagation(); setEditing(s); }}
                        className="text-xs px-2 py-1 rounded"
                        style={{ background: '#2a2a35', color: '#aaa' }}
                      >
                        Edit
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          if (confirm(`Delete "${s.name}"?`)) remove(s.id);
                        }}
                        className="text-xs px-2 py-1 rounded"
                        style={{ background: '#2a1a1a', color: '#f87171' }}
                      >
                        Del
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={9} className="px-5 py-10 text-center text-sm" style={{ color: '#555' }}>
                    No subscriptions found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {editing !== undefined && (
        <SubscriptionModal initial={editing} onClose={() => setEditing(undefined)} />
      )}
    </div>
  );
}
