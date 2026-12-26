'use client';

import { useState } from 'react';
import { generateDemoData, resetDemoData } from '@/lib/services/demoData';
import { Database, Trash2 } from 'lucide-react';

export default function SettingsPage() {
  const [status, setStatus] = useState<string>('');
  const [loading, setLoading] = useState(false);

  const handleGenerate = async () => {
    setLoading(true);
    try {
      const result = await generateDemoData();
      setStatus(result.skipped ? 'Demo data already exists.' : `Generated: ${JSON.stringify(result.counts)}`);
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : String(e);
      setStatus(`Error: ${msg}`);
    }
    setLoading(false);
  };

  const handleReset = async () => {
    if (!confirm('This will delete ALL local data. Continue?')) return;
    setLoading(true);
    try {
      await resetDemoData();
      setStatus('All data reset. Reload the page.');
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : String(e);
      setStatus(`Error: ${msg}`);
    }
    setLoading(false);
  };

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <h1 className="font-serif text-2xl font-bold tracking-tight">Settings</h1>
        <p className="mt-1 font-ui text-sm text-[var(--cf-text-muted)]">
          Local data management. All data is stored in your browser&apos;s IndexedDB.
        </p>
      </div>

      <div className="rounded-lg border border-[var(--cf-border)] bg-[var(--cf-surface)] p-6 space-y-4">
        <h2 className="font-serif text-lg font-semibold">Demo Data</h2>
        <p className="font-ui text-sm text-[var(--cf-text-muted)]">
          Generate sample contracts, counterparties, clauses, and templates to test the full lifecycle.
          Demo records are clearly marked with <code className="rounded bg-[var(--cf-bg)] px-1">isDemo: true</code>.
        </p>
        <div className="flex gap-2">
          <button
            onClick={handleGenerate}
            disabled={loading}
            className="flex items-center gap-1.5 rounded-md bg-[var(--cf-accent)] px-4 py-2 font-ui text-sm font-medium text-white disabled:opacity-50"
          >
            <Database className="h-4 w-4" />
            Generate Demo Data
          </button>
          <button
            onClick={handleReset}
            disabled={loading}
            className="flex items-center gap-1.5 rounded-md border border-red-300 px-4 py-2 font-ui text-sm text-red-600 hover:bg-red-50 disabled:opacity-50"
          >
            <Trash2 className="h-4 w-4" />
            Reset All Data
          </button>
        </div>
        {status && (
          <p className="rounded-md bg-[var(--cf-bg)] p-3 font-mono text-xs text-[var(--cf-text-muted)]">
            {status}
          </p>
        )}
      </div>

      <div className="rounded-lg border border-[var(--cf-border)] bg-[var(--cf-surface)] p-6">
        <h2 className="font-serif text-lg font-semibold">About</h2>
        <p className="mt-2 font-ui text-sm text-[var(--cf-text-muted)]">
          ContractFlow — Every agreement. Every version. Under control.
        </p>
        <p className="mt-1 font-ui text-xs text-[var(--cf-text-muted)]">
          Frontend-only contract lifecycle management. No backend required. Data persists locally via IndexedDB.
        </p>
      </div>
    </div>
  );
}
