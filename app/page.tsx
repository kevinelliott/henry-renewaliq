'use client';

import { useState } from 'react';
import Link from 'next/link';
import { SubscriptionProvider, useSubscriptions } from '@/components/SubscriptionStore';
import { SubscriptionModal } from '@/components/SubscriptionModal';
import { UrgencyBadge, StatusBadge } from '@/components/UrgencyBadge';
import { daysUntilRenewal, annualCost } from '@/lib/data';
import { Subscription } from '@/lib/types';

export default function DashboardPage() {
  return (
    <SubscriptionProvider>
      <Dashboard />
    </SubscriptionProvider>
  );
}

function Dashboard() {
  const { subscriptions } = useSubscriptions();
  const [editing, setEditing] = useState<Subscription | null | undefined>(undefined);

  const active = subscriptions.filter((s) => s.status !== 'cancelled');
  const monthlyTotal = active.reduce((sum, s) => sum + s.monthlyCost, 0);
  const annualTotal = active.reduce((sum, s) => sum + annualCost(s), 0);

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  // Renewals this month (1-31 days)
  const renewalsThisMonth = active.filter((s) => {
    const d = daysUntilRenewal(s.renewalDate);
    return d >= 0 && d <= 31;
  });

  // At risk: auto-renews in <14 days, status not cancelled
  const atRisk = active.filter((s) => {
    const d = daysUntilRenewal(s.renewalDate);
    return s.autoRenews && d >= 0 && d <= 14;
  });

  // Upcoming (next 90 days, sorted)
  const upcoming = active
    .filter((s) => {
      const d = daysUntilRenewal(s.renewalDate);
      return d >= -1 && d <= 90;
    })
    .sort((a, b) => daysUntilRenewal(a.renewalDate) - daysUntilRenewal(b.renewalDate));

  // Forgotten: last reviewed > 6 months ago
  const sixMonthsAgo = new Date();
  sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);
  const forgotten = active.filter((s) => new Date(s.lastReviewed) < sixMonthsAgo);

  return (
    <div className="p-6 max-w-6xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold" style={{ color: '#f0f0f5' }}>Dashboard</h1>
          <p className="text-sm mt-1" style={{ color: '#888' }}>
            Track renewals, avoid waste, stay in control.
          </p>
        </div>
        <button
          onClick={() => setEditing(null)}
          className="px-4 py-2 rounded-lg text-sm font-semibold"
          style={{ background: '#7c3aed', color: '#fff' }}
        >
          + Add Subscription
        </button>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        <StatCard label="Monthly Spend" value={`$${monthlyTotal.toLocaleString()}`} sub="active subs" color="#a78bfa" />
        <StatCard label="Annual Spend" value={`$${annualTotal.toLocaleString()}`} sub="projected" color="#60a5fa" />
        <StatCard
          label="Renewing (30d)"
          value={String(renewalsThisMonth.length)}
          sub={`$${renewalsThisMonth.reduce((s, x) => s + x.monthlyCost, 0).toLocaleString()}/mo`}
          color="#fbbf24"
        />
        <StatCard
          label="⚠️ At Risk"
          value={String(atRisk.length)}
          sub="auto-renewing <14d"
          color="#f87171"
          alert={atRisk.length > 0}
        />
      </div>

      {/* Upcoming Renewals */}
      <Section title="🗓 Upcoming Renewals" subtitle="Next 90 days">
        {upcoming.length === 0 ? (
          <Empty>No renewals in the next 90 days.</Empty>
        ) : (
          <Table>
            <thead>
              <tr>
                {['Name', 'Vendor', 'Cost/mo', 'Renews', 'Auto?', 'Status', ''].map((h) => (
                  <Th key={h}>{h}</Th>
                ))}
              </tr>
            </thead>
            <tbody>
              {upcoming.map((s) => (
                <tr
                  key={s.id}
                  className="border-t cursor-pointer hover:bg-white/5 transition-colors"
                  style={{ borderColor: '#2a2a35' }}
                  onClick={() => setEditing(s)}
                >
                  <Td>
                    <span className="font-medium" style={{ color: '#f0f0f5' }}>{s.name}</span>
                  </Td>
                  <Td>{s.vendor}</Td>
                  <Td>${s.monthlyCost.toLocaleString()}</Td>
                  <Td><UrgencyBadge renewalDate={s.renewalDate} /></Td>
                  <Td>
                    <span style={{ color: s.autoRenews ? '#f87171' : '#4ade80' }}>
                      {s.autoRenews ? '⚡ Yes' : '✓ No'}
                    </span>
                  </Td>
                  <Td><StatusBadge status={s.status} /></Td>
                  <Td>
                    <button
                      onClick={(e) => { e.stopPropagation(); setEditing(s); }}
                      className="text-xs px-2 py-1 rounded"
                      style={{ background: '#2a2a35', color: '#aaa' }}
                    >
                      Edit
                    </button>
                  </Td>
                </tr>
              ))}
            </tbody>
          </Table>
        )}
      </Section>

      {/* Forgotten Subscriptions */}
      {forgotten.length > 0 && (
        <Section
          title="🕰 Forgotten Subscriptions"
          subtitle={`${forgotten.length} subscription${forgotten.length > 1 ? 's' : ''} not reviewed in 6+ months`}
        >
          <div
            className="rounded-lg border px-4 py-3 mb-2"
            style={{ background: '#1e1510', borderColor: '#4a3010' }}
          >
            <p className="text-sm" style={{ color: '#fbbf24' }}>
              These subs haven&apos;t been reviewed recently. You might be paying for things you don&apos;t use.
              Annual waste: <strong>${forgotten.reduce((s, x) => s + annualCost(x), 0).toLocaleString()}</strong>
            </p>
          </div>
          <Table>
            <thead>
              <tr>
                {['Name', 'Cost/mo', 'Annual', 'Last Reviewed', ''].map((h) => <Th key={h}>{h}</Th>)}
              </tr>
            </thead>
            <tbody>
              {forgotten.map((s) => (
                <tr
                  key={s.id}
                  className="border-t cursor-pointer hover:bg-white/5"
                  style={{ borderColor: '#2a2a35' }}
                  onClick={() => setEditing(s)}
                >
                  <Td><span className="font-medium" style={{ color: '#f0f0f5' }}>{s.name}</span></Td>
                  <Td>${s.monthlyCost.toLocaleString()}</Td>
                  <Td>${annualCost(s).toLocaleString()}</Td>
                  <Td style={{ color: '#f87171' }}>{new Date(s.lastReviewed).toLocaleDateString()}</Td>
                  <Td>
                    <button
                      onClick={(e) => { e.stopPropagation(); setEditing(s); }}
                      className="text-xs px-2 py-1 rounded"
                      style={{ background: '#2a2a35', color: '#aaa' }}
                    >
                      Review
                    </button>
                  </Td>
                </tr>
              ))}
            </tbody>
          </Table>
        </Section>
      )}

      <div className="mt-4 text-right">
        <Link href="/subscriptions" className="text-sm" style={{ color: '#7c3aed' }}>
          View all subscriptions →
        </Link>
      </div>

      {/* Modal */}
      {editing !== undefined && (
        <SubscriptionModal initial={editing} onClose={() => setEditing(undefined)} />
      )}
    </div>
  );
}

function StatCard({
  label, value, sub, color, alert,
}: {
  label: string; value: string; sub: string; color: string; alert?: boolean;
}) {
  return (
    <div
      className="rounded-xl border p-4"
      style={{
        background: alert ? '#1e0f0f' : '#141418',
        borderColor: alert ? '#5a1a1a' : '#2a2a35',
      }}
    >
      <div className="text-xs mb-1 font-medium" style={{ color: '#888' }}>{label}</div>
      <div className="text-2xl font-bold" style={{ color }}>{value}</div>
      <div className="text-xs mt-1" style={{ color: '#666' }}>{sub}</div>
    </div>
  );
}

function Section({
  title, subtitle, children,
}: {
  title: string; subtitle?: string; children: React.ReactNode;
}) {
  return (
    <div
      className="rounded-xl border mb-6 overflow-hidden"
      style={{ background: '#141418', borderColor: '#2a2a35' }}
    >
      <div className="px-5 py-4 border-b" style={{ borderColor: '#2a2a35' }}>
        <h2 className="font-semibold" style={{ color: '#f0f0f5' }}>{title}</h2>
        {subtitle && <p className="text-xs mt-0.5" style={{ color: '#666' }}>{subtitle}</p>}
      </div>
      <div className="p-0">{children}</div>
    </div>
  );
}

function Table({ children }: { children: React.ReactNode }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">{children}</table>
    </div>
  );
}

function Th({ children }: { children: React.ReactNode }) {
  return (
    <th className="text-left px-5 py-3 text-xs font-medium" style={{ color: '#666' }}>
      {children}
    </th>
  );
}

function Td({ children, style }: { children: React.ReactNode; style?: React.CSSProperties }) {
  return (
    <td className="px-5 py-3" style={{ color: '#aaa', ...style }}>
      {children}
    </td>
  );
}

function Empty({ children }: { children: React.ReactNode }) {
  return (
    <p className="px-5 py-6 text-sm" style={{ color: '#555' }}>
      {children}
    </p>
  );
}
