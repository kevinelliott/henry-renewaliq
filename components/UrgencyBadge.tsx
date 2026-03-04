import { daysUntilRenewal } from '@/lib/data';

export function UrgencyBadge({ renewalDate }: { renewalDate: string }) {
  const days = daysUntilRenewal(renewalDate);

  if (days < 0) {
    return (
      <span className="px-2 py-0.5 rounded text-xs font-semibold" style={{ background: '#3f1a1a', color: '#f87171' }}>
        Overdue
      </span>
    );
  }
  if (days <= 7) {
    return (
      <span className="px-2 py-0.5 rounded text-xs font-semibold" style={{ background: '#3f1a1a', color: '#f87171' }}>
        {days}d — URGENT
      </span>
    );
  }
  if (days <= 30) {
    return (
      <span className="px-2 py-0.5 rounded text-xs font-semibold" style={{ background: '#3a2a10', color: '#fbbf24' }}>
        {days}d
      </span>
    );
  }
  if (days <= 90) {
    return (
      <span className="px-2 py-0.5 rounded text-xs font-semibold" style={{ background: '#0f2e1a', color: '#4ade80' }}>
        {days}d
      </span>
    );
  }
  return (
    <span className="px-2 py-0.5 rounded text-xs font-semibold" style={{ background: '#1e1e2a', color: '#888' }}>
      {days}d
    </span>
  );
}

export function StatusBadge({ status }: { status: string }) {
  const styles: Record<string, { bg: string; color: string }> = {
    active: { bg: '#0f2e1a', color: '#4ade80' },
    cancelled: { bg: '#1e1e2a', color: '#888' },
    reviewing: { bg: '#1e1a30', color: '#a78bfa' },
    paused: { bg: '#3a2a10', color: '#fbbf24' },
  };
  const s = styles[status] || { bg: '#1e1e2a', color: '#888' };
  return (
    <span className="px-2 py-0.5 rounded text-xs font-semibold capitalize" style={s}>
      {status}
    </span>
  );
}
