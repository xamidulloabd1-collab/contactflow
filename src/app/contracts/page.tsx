'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { db } from '@/lib/db';
import type { Contract } from '@/types';
import { Plus, Search } from 'lucide-react';

const STATUS_LABELS: Record<string, string> = {
  draft: 'Draft',
  in_review: 'In Review',
  pending_approval: 'Pending Approval',
  approved: 'Approved',
  awaiting_signature: 'Awaiting Signature',
  active: 'Active',
  expiring: 'Expiring',
  expired: 'Expired',
  terminated: 'Terminated',
  archived: 'Archived',
};

export default function ContractsPage() {
  const [contracts, setContracts] = useState<Contract[]>([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    db.contracts.toArray().then((data) => {
      setContracts(data);
      setLoading(false);
    });
  }, []);

  const filtered = contracts.filter((c) => {
    const matchSearch =
      !search ||
      c.title.toLowerCase().includes(search.toLowerCase()) ||
      c.contractNumber.toLowerCase().includes(search.toLowerCase()) ||
      c.counterpartyName.toLowerCase().includes(search.toLowerCase());
    const matchStatus = statusFilter === 'all' || c.status === statusFilter;
    return matchSearch && matchStatus;
  });

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <div className="h-6 w-6 animate-spin rounded-full border-2 border-[var(--cf-brass)] border-t-transparent" />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-serif text-2xl font-bold tracking-tight">Contracts</h1>
          <p className="mt-1 font-ui text-sm text-[var(--cf-text-muted)]">
            {contracts.length} contracts in workspace
          </p>
        </div>
        <Link
          href="/contracts/new"
          className="flex items-center gap-1.5 rounded-md bg-[var(--cf-accent)] px-3 py-2 text-sm font-ui font-medium text-white hover:opacity-90"
        >
          <Plus className="h-4 w-4" />
          New Contract
        </Link>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <div className="flex flex-1 items-center gap-2 rounded-md border border-[var(--cf-border)] bg-[var(--cf-surface)] px-3 py-2">
          <Search className="h-4 w-4 text-[var(--cf-text-muted)]" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by title, number, counterparty..."
            className="flex-1 bg-transparent text-sm font-ui outline-none"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-md border border-[var(--cf-border)] bg-[var(--cf-surface)] px-3 py-2 text-sm font-ui"
        >
          <option value="all">All Statuses</option>
          {Object.entries(STATUS_LABELS).map(([k, v]) => (
            <option key={k} value={k}>{v}</option>
          ))}
        </select>
      </div>

      <div className="rounded-lg border border-[var(--cf-border)] bg-[var(--cf-surface)] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="border-b border-[var(--cf-border)] bg-[var(--cf-bg)]">
              <tr>
                <th className="px-4 py-2.5 font-ui text-[11px] font-semibold uppercase tracking-wider text-[var(--cf-text-muted)]">Contract</th>
                <th className="px-4 py-2.5 font-ui text-[11px] font-semibold uppercase tracking-wider text-[var(--cf-text-muted)]">Counterparty</th>
                <th className="px-4 py-2.5 font-ui text-[11px] font-semibold uppercase tracking-wider text-[var(--cf-text-muted)]">Status</th>
                <th className="px-4 py-2.5 font-ui text-[11px] font-semibold uppercase tracking-wider text-[var(--cf-text-muted)]">Expiration</th>
                <th className="px-4 py-2.5 font-ui text-[11px] font-semibold uppercase tracking-wider text-[var(--cf-text-muted)]">Owner</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--cf-border)]">
              {filtered.map((c) => (
                <tr key={c.id} className="hover:bg-[var(--cf-accent-soft)] transition-colors">
                  <td className="px-4 py-3">
                    <Link href={`/contracts/${c.id}`} className="block">
                      <p className="font-ui text-sm font-medium">{c.title}</p>
                      <p className="font-ui text-xs text-[var(--cf-text-muted)]">{c.contractNumber}</p>
                    </Link>
                  </td>
                  <td className="px-4 py-3 font-ui text-sm">{c.counterpartyName}</td>
                  <td className="px-4 py-3">
                    <span className={`rounded-full px-2 py-0.5 font-ui text-[10px] font-medium ${
                      c.status === 'active' ? 'bg-emerald-100 text-emerald-800' :
                      c.status === 'draft' ? 'bg-slate-100 text-slate-700' :
                      c.status === 'expiring' ? 'bg-orange-100 text-orange-800' :
                      'bg-gray-100 text-gray-600'
                    }`}>
                      {STATUS_LABELS[c.status] || c.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 font-ui text-sm text-[var(--cf-text-muted)]">
                    {c.expirationDate ? new Date(c.expirationDate).toLocaleDateString() : '—'}
                  </td>
                  <td className="px-4 py-3 font-ui text-sm">{c.owner}</td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-4 py-12 text-center font-ui text-sm text-[var(--cf-text-muted)]">
                    No contracts match your filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
