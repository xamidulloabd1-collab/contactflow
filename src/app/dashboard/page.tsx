'use client';

import { Suspense, useEffect, useMemo, useState, useSyncExternalStore } from 'react';
import { db } from '@/lib/db';
import type { Contract } from '@/types';
import {
  FileText, Clock, CheckCircle, AlertTriangle, TrendingUp,
  type LucideIcon,
} from 'lucide-react';

// ------------------------------------------------------------
// Client-only "now" via useSyncExternalStore.
// Server snapshot returns null so prerender never reads Date.now().
// Client snapshot reads Date.now() — pure, stable per re-render.
// ------------------------------------------------------------
function subscribe() {
  // No real subscription needed — value refreshes on every mount.
  return () => {};
}
function getClientSnapshot(): number {
  return Date.now();
}
function getServerSnapshot(): number {
  return 0;
}

function useNowMs(): number {
  return useSyncExternalStore(subscribe, getClientSnapshot, getServerSnapshot);
}

export default function DashboardPage() {
  return (
    <Suspense
      fallback={
        <div className="flex h-64 items-center justify-center">
          <div className="h-6 w-6 animate-spin rounded-full border-2 border-[var(--cf-brass)] border-t-transparent" />
        </div>
      }
    >
      <DashboardContent />
    </Suspense>
  );
}

function DashboardContent() {
  const [contracts, setContracts] = useState<Contract[]>([]);
  const [loading, setLoading] = useState(true);
  const nowMs = useNowMs();

  useEffect(() => {
    let cancelled = false;
    db.contracts.toArray().then((data) => {
      if (!cancelled) {
        setContracts(data);
        setLoading(false);
      }
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const stats = useMemo(() => {
    return {
      total: contracts.length,
      active: contracts.filter((c) => c.status === 'active').length,
      draft: contracts.filter((c) => c.status === 'draft').length,
      pendingReview: contracts.filter((c) => c.status === 'in_review').length,
      pendingApproval: contracts.filter((c) => c.status === 'pending_approval').length,
      expiringSoon: contracts.filter((c) => {
        if (!c.expirationDate) return false;
        const days = Math.ceil((new Date(c.expirationDate).getTime() - nowMs) / 86400000);
        return days >= 0 && days <= 30;
      }).length,
      archived: contracts.filter((c) => c.status === 'archived').length,
    };
  }, [contracts, nowMs]);

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <div className="h-6 w-6 animate-spin rounded-full border-2 border-[var(--cf-brass)] border-t-transparent" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-2xl font-bold tracking-tight">Command Center</h1>
        <p className="mt-1 font-ui text-sm text-[var(--cf-text-muted)]">
          Contract lifecycle overview — derived from local records.
        </p>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        <StatCard label="Total Contracts" value={stats.total} icon={FileText} />
        <StatCard label="Active" value={stats.active} icon={CheckCircle} color="sage" />
        <StatCard label="Draft" value={stats.draft} icon={Clock} color="slate" />
        <StatCard label="In Review" value={stats.pendingReview} icon={Clock} color="brass" />
        <StatCard label="Pending Approval" value={stats.pendingApproval} icon={AlertTriangle} color="burgundy" />
        <StatCard label="Expiring Soon" value={stats.expiringSoon} icon={TrendingUp} color="burgundy" />
      </div>

      {contracts.length === 0 && (
        <div className="rounded-lg border border-dashed border-[var(--cf-border)] bg-[var(--cf-surface)] p-12 text-center">
          <FileText className="mx-auto h-10 w-10 text-[var(--cf-text-muted)]" />
          <h2 className="mt-4 font-serif text-lg font-semibold">No contracts yet</h2>
          <p className="mt-1 font-ui text-sm text-[var(--cf-text-muted)]">
            Generate demo data or create your first contract to get started.
          </p>
        </div>
      )}

      {contracts.length > 0 && (
        <div className="rounded-lg border border-[var(--cf-border)] bg-[var(--cf-surface)]">
          <div className="border-b border-[var(--cf-border)] px-4 py-3">
            <h2 className="font-serif text-sm font-semibold">Recently Updated Contracts</h2>
          </div>
          <div className="divide-y divide-[var(--cf-border)]">
            {[...contracts]
              .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
              .slice(0, 8)
              .map((c) => (
                <div key={c.id} className="flex items-center justify-between px-4 py-2.5">
                  <div>
                    <p className="font-ui text-sm font-medium">{c.title}</p>
                    <p className="font-ui text-xs text-[var(--cf-text-muted)]">
                      {c.contractNumber} · {c.counterpartyName}
                    </p>
                  </div>
                  <StatusBadge status={c.status} />
                </div>
              ))}
          </div>
        </div>
      )}
    </div>
  );
}

function StatCard({
  label, value, icon: Icon, color = 'default',
}: {
  label: string; value: number; icon: LucideIcon; color?: string;
}) {
  const colorMap: Record<string, string> = {
    default: 'text-[var(--cf-text)]',
    sage: 'text-[var(--cf-sage)]',
    slate: 'text-[var(--cf-slate)]',
    brass: 'text-[var(--cf-brass)]',
    burgundy: 'text-[var(--cf-burgundy)]',
  };
  return (
    <div className="rounded-lg border border-[var(--cf-border)] bg-[var(--cf-surface)] p-3">
      <div className="flex items-center justify-between">
        <Icon className={`h-4 w-4 ${colorMap[color] || colorMap.default}`} />
        <span className="font-mono text-lg font-bold">{value}</span>
      </div>
      <p className="mt-1 font-ui text-[11px] text-[var(--cf-text-muted)]">{label}</p>
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  const colors: Record<string, string> = {
    draft: 'bg-slate-100 text-slate-700',
    in_review: 'bg-amber-100 text-amber-800',
    pending_approval: 'bg-red-100 text-red-800',
    approved: 'bg-green-100 text-green-800',
    active: 'bg-emerald-100 text-emerald-800',
    expiring: 'bg-orange-100 text-orange-800',
    expired: 'bg-gray-100 text-gray-600',
    archived: 'bg-gray-100 text-gray-500',
  };
  return (
    <span className={`rounded-full px-2 py-0.5 font-ui text-[10px] font-medium ${colors[status] || 'bg-gray-100 text-gray-600'}`}>
      {status.replace(/_/g, ' ')}
    </span>
  );
}
