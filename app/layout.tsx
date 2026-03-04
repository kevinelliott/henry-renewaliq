import type { Metadata } from 'next';
import './globals.css';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'RenewalIQ — Track SaaS & Contract Renewals',
  description: 'Stop paying for things you forgot about. Track every subscription and contract renewal.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen" style={{ background: '#0f0f13', color: '#f0f0f5' }}>
        {/* Sidebar + main layout */}
        <div className="flex min-h-screen">
          {/* Sidebar */}
          <aside
            className="w-56 flex-shrink-0 border-r flex flex-col gap-1 px-3 py-6"
            style={{ background: '#141418', borderColor: '#2a2a35' }}
          >
            {/* Logo */}
            <div className="mb-8 px-2">
              <span className="text-xl font-bold" style={{ color: '#a78bfa' }}>
                🔄 RenewalIQ
              </span>
            </div>

            <NavLink href="/" label="📊 Dashboard" />
            <NavLink href="/subscriptions" label="📋 Subscriptions" />
            <NavLink href="/subscriptions/new" label="➕ Add New" />

            <div className="flex-1" />
            <div className="px-2 text-xs" style={{ color: '#555' }}>
              Built by Henry 🗿
            </div>
          </aside>

          {/* Main content */}
          <main className="flex-1 overflow-auto">{children}</main>
        </div>
      </body>
    </html>
  );
}

function NavLink({ href, label }: { href: string; label: string }) {
  return (
    <Link
      href={href}
      className="block px-3 py-2 rounded-lg text-sm font-medium transition-colors"
      style={{ color: '#aaa' }}
    >
      {label}
    </Link>
  );
}
