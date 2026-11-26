import { Flame, LogIn, LogOut, Zap } from 'lucide-react';
import type { User } from 'firebase/auth';

export type WorkspaceSection = 'learn' | 'manager';

interface TopNavHeaderProps {
  activeSection: WorkspaceSection;
  onNavigateSection: (section: WorkspaceSection) => void;
  user: User | null;
  isManager: boolean;
  authLoading: boolean;
  onSignIn: () => void;
  onSignOut: () => void;
  totalXp: number;
  streakDays: number;
}

export function TopNavHeader({
  activeSection,
  onNavigateSection,
  user,
  isManager,
  authLoading,
  onSignIn,
  onSignOut,
  totalXp,
  streakDays,
}: TopNavHeaderProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/90 bg-white/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-[1140px] items-center justify-between gap-4 px-4 sm:gap-8 sm:px-6">
        {/* Zone 1: Single-element Brand Wordmark */}
        <a
          href="#learn"
          onClick={(e) => {
            e.preventDefault();
            onNavigateSection('learn');
          }}
          className="text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0"
        >
          Axiom
        </a>

        {/* Zone 2: Clean Single-Line Navigation Links (Learner & Manager Studio) */}
        <nav
          aria-label="Primary workspace navigation"
          className="flex items-center gap-6 text-sm font-medium"
        >
          <button
            type="button"
            onClick={() => onNavigateSection('learn')}
            className={`relative py-1 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded ${
              activeSection === 'learn'
                ? 'text-slate-900 font-semibold'
                : 'text-slate-500 hover:text-slate-900'
            }`}
          >
            Learn
            {activeSection === 'learn' && (
              <span
                aria-hidden="true"
                className="absolute inset-x-0 -bottom-[19px] h-0.5 bg-blue-600"
              />
            )}
          </button>

          <button
            type="button"
            onClick={() => onNavigateSection('manager')}
            className={`relative py-1 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded ${
              activeSection === 'manager'
                ? 'text-slate-900 font-semibold'
                : 'text-slate-500 hover:text-slate-900'
            }`}
          >
            Manager Studio
            {activeSection === 'manager' && (
              <span
                aria-hidden="true"
                className="absolute inset-x-0 -bottom-[19px] h-0.5 bg-blue-600"
              />
            )}
          </button>
        </nav>

        {/* Zone 3: Compact Metrics + Auth Action */}
        <div className="flex items-center gap-4 shrink-0">
          <div className="hidden sm:flex items-center gap-3 text-xs font-semibold tabular-nums text-slate-700 whitespace-nowrap">
            <span className="inline-flex items-center gap-1" title="Days cleared">
              <Flame className="h-3.5 w-3.5 text-amber-500" aria-hidden="true" />
              <span data-testid="hub-streak">{streakDays}</span>
            </span>
            <span aria-hidden="true" className="text-slate-300">
              ·
            </span>
            <span className="inline-flex items-center gap-1">
              <Zap className="h-3.5 w-3.5 text-amber-500 fill-amber-400" aria-hidden="true" />
              <span data-testid="hub-xp">{totalXp} XP</span>
            </span>
          </div>

          {authLoading ? (
            <span className="text-xs text-slate-400 whitespace-nowrap">Loading…</span>
          ) : user ? (
            <div className="flex items-center gap-2.5">
              <div className="hidden md:block text-right leading-tight">
                <div className="max-w-[130px] truncate text-xs font-semibold text-slate-900">
                  {user.displayName || user.email}
                </div>
                <div className="text-[11px] text-slate-500">
                  {isManager ? 'Manager' : 'Learner'}
                </div>
              </div>
              <button
                type="button"
                onClick={onSignOut}
                aria-label="Sign out"
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 whitespace-nowrap shrink-0"
              >
                <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Sign Out</span>
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={onSignIn}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-slate-900 px-3.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-1 whitespace-nowrap shrink-0"
            >
              <LogIn className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Sign In</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
