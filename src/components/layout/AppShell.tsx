'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard, FileText, Files, BookTemplate, Library,
  CheckSquare, Users, Calendar, RefreshCw, Archive,
  BarChart3, Settings, Search, Plus, Bell, ChevronDown,
  Menu, X, Moon, Sun, Globe
} from 'lucide-react';
import { useAppStore } from '@/store';
import { cn } from '@/lib/utils/cn';

const NAV_ITEMS = [
  { href: '/dashboard', label: 'Command Center', icon: LayoutDashboard },
  { href: '/contracts', label: 'Contracts', icon: FileText },
  { href: '/documents', label: 'Documents', icon: Files },
  { href: '/templates', label: 'Templates', icon: BookTemplate },
  { href: '/clauses', label: 'Clause Library', icon: Library },
  { href: '/approvals', label: 'Review & Approvals', icon: CheckSquare },
  { href: '/counterparties', label: 'Counterparties', icon: Users },
  { href: '/calendar', label: 'Calendar', icon: Calendar },
  { href: '/renewals', label: 'Renewals', icon: RefreshCw },
  { href: '/archive', label: 'Archive', icon: Archive },
  { href: '/reports', label: 'Reports', icon: BarChart3 },
  { href: '/settings', label: 'Settings', icon: Settings },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { sidebarCollapsed, toggleSidebar, theme, setTheme, locale, setLocale } = useAppStore();
  const [searchOpen, setSearchOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Apply theme to document
  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
  }, [theme]);

  // Ctrl+K for search
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setSearchOpen(true);
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, []);

  return (
    <div className="flex h-screen overflow-hidden bg-[var(--cf-bg)]">
      {/* Sidebar */}
      <aside
        className={cn(
          'flex flex-col border-r border-[var(--cf-border)] bg-[var(--cf-surface)] transition-all duration-200',
          sidebarCollapsed ? 'w-16' : 'w-60',
          'hidden md:flex'
        )}
      >
        {/* Logo */}
        <div className="flex h-14 items-center border-b border-[var(--cf-border)] px-4">
          <Link href="/dashboard" className="flex items-center gap-2">
            <span className="font-serif text-lg font-bold tracking-tight text-[var(--cf-accent)]">
              CF
            </span>
            {!sidebarCollapsed && (
              <span className="font-serif text-sm font-semibold tracking-tight">
                ContractFlow
              </span>
            )}
          </Link>
        </div>

        {/* Nav */}
        <nav className="flex-1 overflow-y-auto py-2">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href || pathname?.startsWith(item.href + '/');
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  'mx-2 mb-0.5 flex items-center gap-3 rounded-md px-3 py-2 text-sm font-ui transition-colors',
                  active
                    ? 'bg-[var(--cf-accent-soft)] text-[var(--cf-accent)] font-medium'
                    : 'text-[var(--cf-text-muted)] hover:bg-[var(--cf-accent-soft)] hover:text-[var(--cf-text)]'
                )}
                title={sidebarCollapsed ? item.label : undefined}
              >
                <Icon className="h-4 w-4 shrink-0" />
                {!sidebarCollapsed && <span>{item.label}</span>}
              </Link>
            );
          })}
        </nav>

        {/* Collapse button */}
        <button
          onClick={toggleSidebar}
          className="flex h-10 items-center justify-center border-t border-[var(--cf-border)] text-[var(--cf-text-muted)] hover:text-[var(--cf-text)]"
        >
          <Menu className="h-4 w-4" />
        </button>
      </aside>

      {/* Main area */}
      <div className="flex flex-1 flex-col overflow-hidden">
        {/* Header */}
        <header className="flex h-14 shrink-0 items-center justify-between border-b border-[var(--cf-border)] bg-[var(--cf-surface)] px-4">
          <div className="flex items-center gap-3">
            <button
              className="md:hidden text-[var(--cf-text-muted)]"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
            <button
              onClick={() => setSearchOpen(true)}
              className="flex items-center gap-2 rounded-md border border-[var(--cf-border)] bg-[var(--cf-bg)] px-3 py-1.5 text-sm font-ui text-[var(--cf-text-muted)] hover:border-[var(--cf-brass)] transition-colors"
            >
              <Search className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Search...</span>
              <kbd className="hidden sm:inline rounded bg-[var(--cf-border)] px-1.5 py-0.5 text-[10px] font-mono">
                Ctrl+K
              </kbd>
            </button>
          </div>

          <div className="flex items-center gap-2">
            {/* Locale */}
            <button
              onClick={() => {
                const next = locale === 'uz' ? 'ru' : locale === 'ru' ? 'en' : 'uz';
                setLocale(next);
              }}
              className="flex items-center gap-1 rounded-md px-2 py-1.5 text-xs font-ui text-[var(--cf-text-muted)] hover:bg-[var(--cf-accent-soft)]"
            >
              <Globe className="h-3.5 w-3.5" />
              {locale.toUpperCase()}
            </button>

            {/* Theme */}
            <button
              onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}
              className="rounded-md p-1.5 text-[var(--cf-text-muted)] hover:bg-[var(--cf-accent-soft)]"
            >
              {theme === 'light' ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
            </button>

            {/* Notifications */}
            <button className="relative rounded-md p-1.5 text-[var(--cf-text-muted)] hover:bg-[var(--cf-accent-soft)]">
              <Bell className="h-4 w-4" />
              <span className="absolute right-1 top-1 h-1.5 w-1.5 rounded-full bg-[var(--cf-accent)]" />
            </button>

            {/* Quick create */}
            <Link
              href="/contracts/new"
              className="flex items-center gap-1.5 rounded-md bg-[var(--cf-accent)] px-3 py-1.5 text-xs font-ui font-medium text-white hover:opacity-90 transition-opacity"
            >
              <Plus className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">New Contract</span>
            </Link>

            {/* Profile */}
            <button className="flex items-center gap-1.5 rounded-md px-2 py-1.5 text-sm font-ui text-[var(--cf-text-muted)] hover:bg-[var(--cf-accent-soft)]">
              <div className="flex h-6 w-6 items-center justify-center rounded-full bg-[var(--cf-brass)] text-[10px] font-bold text-white">
                JD
              </div>
              <ChevronDown className="h-3 w-3" />
            </button>
          </div>
        </header>

        {/* Mobile menu overlay */}
        {mobileMenuOpen && (
          <div className="fixed inset-0 z-40 md:hidden">
            <div className="absolute inset-0 bg-black/40" onClick={() => setMobileMenuOpen(false)} />
            <div className="absolute left-0 top-0 h-full w-60 bg-[var(--cf-surface)] shadow-xl">
              <div className="flex h-14 items-center border-b border-[var(--cf-border)] px-4">
                <span className="font-serif text-lg font-bold text-[var(--cf-accent)]">CF</span>
                <span className="ml-2 font-serif text-sm font-semibold">ContractFlow</span>
              </div>
              <nav className="py-2">
                {NAV_ITEMS.map((item) => {
                  const Icon = item.icon;
                  const active = pathname === item.href;
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setMobileMenuOpen(false)}
                      className={cn(
                        'mx-2 mb-0.5 flex items-center gap-3 rounded-md px-3 py-2 text-sm font-ui',
                        active
                          ? 'bg-[var(--cf-accent-soft)] text-[var(--cf-accent)] font-medium'
                          : 'text-[var(--cf-text-muted)]'
                      )}
                    >
                      <Icon className="h-4 w-4" />
                      {item.label}
                    </Link>
                  );
                })}
              </nav>
            </div>
          </div>
        )}

        {/* Content */}
        <main className="flex-1 overflow-y-auto p-4 md:p-6">
          {children}
        </main>
      </div>

      {/* Global search modal placeholder */}
      {searchOpen && (
        <div className="fixed inset-0 z-50 flex items-start justify-center bg-black/40 pt-20">
          <div className="w-full max-w-lg rounded-lg border border-[var(--cf-border)] bg-[var(--cf-surface)] p-4 shadow-xl">
            <div className="flex items-center gap-2 border-b border-[var(--cf-border)] pb-3">
              <Search className="h-4 w-4 text-[var(--cf-text-muted)]" />
              <input
                autoFocus
                placeholder="Search contracts, clauses, templates..."
                className="flex-1 bg-transparent text-sm font-ui outline-none"
              />
              <button onClick={() => setSearchOpen(false)} className="text-xs text-[var(--cf-text-muted)]">
                ESC
              </button>
            </div>
            <p className="mt-4 text-center text-xs font-ui text-[var(--cf-text-muted)]">
              Global search will be implemented in a later module.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
