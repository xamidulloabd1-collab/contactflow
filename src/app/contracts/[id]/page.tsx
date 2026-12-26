'use client';

import { Suspense, useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { db } from '@/lib/db';
import type { Contract } from '@/types';
import { ArrowLeft, FileText, Clock, CheckSquare, Calendar, Edit3 } from 'lucide-react';

export default function ContractDetailPage() {
  return (
    <Suspense
      fallback={
        <div className="flex h-64 items-center justify-center">
          <div className="h-6 w-6 animate-spin rounded-full border-2 border-[var(--cf-brass)] border-t-transparent" />
        </div>
      }
    >
      <ContractDetailContent />
    </Suspense>
  );
}

function ContractDetailContent() {
  const params = useParams();
  const router = useRouter();
  const [contract, setContract] = useState<Contract | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');

  useEffect(() => {
    if (!params?.id) return;
    let cancelled = false;
    db.contracts.get(params.id as string).then((c) => {
      if (!cancelled) {
        setContract(c || null);
        setLoading(false);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [params?.id]);

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <div className="h-6 w-6 animate-spin rounded-full border-2 border-[var(--cf-brass)] border-t-transparent" />
      </div>
    );
  }

  if (!contract) {
    return (
      <div className="py-12 text-center">
        <p className="font-ui text-sm text-[var(--cf-text-muted)]">Contract not found.</p>
        <Link href="/contracts" className="mt-2 inline-block font-ui text-sm text-[var(--cf-accent)]">
          Back to Contracts
        </Link>
      </div>
    );
  }

  const tabs = [
    { id: 'overview', label: 'Overview', icon: FileText },
    { id: 'document', label: 'Document', icon: Edit3 },
    { id: 'versions', label: 'Versions', icon: Clock },
    { id: 'reviews', label: 'Reviews', icon: CheckSquare },
    { id: 'approvals', label: 'Approvals', icon: CheckSquare },
    { id: 'activity', label: 'Activity', icon: Clock },
    { id: 'deadlines', label: 'Deadlines', icon: Calendar },
  ];

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <button onClick={() => router.back()} className="rounded-md p-1.5 hover:bg-[var(--cf-accent-soft)]">
          <ArrowLeft className="h-4 w-4" />
        </button>
        <div className="flex-1">
          <h1 className="font-serif text-xl font-bold tracking-tight">{contract.title}</h1>
          <p className="font-ui text-xs text-[var(--cf-text-muted)]">
            {contract.contractNumber} · {contract.counterpartyName}
          </p>
        </div>
        <StatusBadge status={contract.status} />
      </div>

      <div className="flex gap-1 overflow-x-auto border-b border-[var(--cf-border)]">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-1.5 whitespace-nowrap border-b-2 px-3 py-2 font-ui text-sm transition-colors ${
                activeTab === tab.id
                  ? 'border-[var(--cf-accent)] text-[var(--cf-accent)]'
                  : 'border-transparent text-[var(--cf-text-muted)] hover:text-[var(--cf-text)]'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              {tab.label}
            </button>
          );
        })}
      </div>

      <div className="rounded-lg border border-[var(--cf-border)] bg-[var(--cf-surface)] p-6">
        {activeTab === 'overview' && <OverviewTab contract={contract} />}
        {activeTab === 'document' && (
          <div className="py-8 text-center">
            <Edit3 className="mx-auto h-8 w-8 text-[var(--cf-text-muted)]" />
            <p className="mt-2 font-ui text-sm text-[var(--cf-text-muted)]">
              Document editor will be available here.
            </p>
            <Link
              href={`/documents/new?contractId=${contract.id}`}
              className="mt-3 inline-block rounded-md bg-[var(--cf-accent)] px-4 py-2 font-ui text-sm font-medium text-white"
            >
              Create Document
            </Link>
          </div>
        )}
        {activeTab !== 'overview' && activeTab !== 'document' && (
          <div className="py-8 text-center">
            <p className="font-ui text-sm text-[var(--cf-text-muted)]">
              {tabs.find((t) => t.id === activeTab)?.label} — coming in a later module.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

function OverviewTab({ contract }: { contract: Contract }) {
  return (
    <div className="grid gap-6 sm:grid-cols-2">
      <InfoRow label="Contract ID" value={contract.contractId} />
      <InfoRow label="Contract Number" value={contract.contractNumber} />
      <InfoRow label="Type" value={contract.contractType.replace(/_/g, ' ')} />
      <InfoRow label="Counterparty" value={contract.counterpartyName} />
      <InfoRow label="Owner" value={contract.owner} />
      <InfoRow label="Department" value={contract.department} />
      <InfoRow label="Effective Date" value={contract.effectiveDate ? new Date(contract.effectiveDate).toLocaleDateString() : '—'} />
      <InfoRow label="Expiration Date" value={contract.expirationDate ? new Date(contract.expirationDate).toLocaleDateString() : '—'} />
      <InfoRow label="Value" value={`${contract.contractValueLabel} ${contract.currency}`} />
      <InfoRow label="Priority" value={contract.priority} />
      <InfoRow label="Created" value={new Date(contract.createdAt).toLocaleDateString()} />
      <InfoRow label="Updated" value={new Date(contract.updatedAt).toLocaleDateString()} />
      <div className="sm:col-span-2">
        <p className="font-ui text-xs font-medium text-[var(--cf-text-muted)]">Description</p>
        <p className="mt-1 font-ui text-sm">{contract.description || '—'}</p>
      </div>
    </div>
  );
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="font-ui text-xs font-medium text-[var(--cf-text-muted)]">{label}</p>
      <p className="mt-0.5 font-ui text-sm capitalize">{value}</p>
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  return (
    <span className="rounded-full bg-[var(--cf-accent-soft)] px-2.5 py-1 font-ui text-[11px] font-medium text-[var(--cf-accent)]">
      {status.replace(/_/g, ' ')}
    </span>
  );
}
