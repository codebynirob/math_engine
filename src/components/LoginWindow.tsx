import { ArrowRight, LogIn } from 'lucide-react';
import { HeroMathAtlasArt } from './EditorialIllustrations';

interface LoginWindowProps {
  isSigningIn: boolean;
  authError: string | null;
  liveProblemsCount: number;
  onGoogleSignIn: () => void;
  onContinueAsGuest: () => void;
}

export function LoginWindow({
  isSigningIn,
  authError,
  liveProblemsCount,
  onGoogleSignIn,
  onContinueAsGuest,
}: LoginWindowProps) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#F8FAFC] px-4 py-8 sm:px-6">
      <main className="w-full max-w-[920px] overflow-hidden rounded-2xl border border-slate-200/90 bg-white">
        <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
          {/* Left Zone: Focused Login Window */}
          <div className="flex flex-col justify-between gap-8 p-7 sm:p-10 lg:col-span-6">
            <div>
              <p className="text-sm font-bold tracking-tight text-slate-900">
                Axiom
              </p>
              <h1 className="mt-4 text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 text-balance">
                Sign in to your learning dashboard
              </h1>
              <p className="mt-2.5 text-[15px] leading-relaxed text-slate-600">
                Explore the 11-topic Knowledge Tree, track your mastery against
                escalating difficulty curves, or enter Manager Studio to author
                problems.
              </p>
            </div>

            <div className="space-y-3">
              {authError && (
                <div
                  role="alert"
                  className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs leading-relaxed text-amber-950"
                >
                  {authError}
                </div>
              )}

              <button
                type="button"
                disabled={isSigningIn}
                onClick={onGoogleSignIn}
                className="inline-flex min-h-[46px] w-full items-center justify-center gap-2.5 rounded-xl bg-slate-900 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60 whitespace-nowrap"
              >
                <LogIn className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>
                  {isSigningIn ? 'Signing in with Google…' : 'Sign in with Google'}
                </span>
              </button>

              <button
                type="button"
                disabled={isSigningIn}
                onClick={onContinueAsGuest}
                className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 disabled:opacity-60 whitespace-nowrap"
              >
                <span>Continue as Guest Learner</span>
                <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 border-t border-slate-100 pt-4 text-xs text-slate-500">
              <span>11 visual tracks</span>
              <span aria-hidden="true">·</span>
              <span>Knowledge Tree</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">
                {liveProblemsCount} live CMS problems
              </span>
            </div>
          </div>

          {/* Right Zone: Mathematical Atlas Preview */}
          <div className="flex flex-col justify-between border-t border-slate-200/80 bg-slate-50/75 p-6 sm:p-8 lg:col-span-6 lg:border-t-0 lg:border-l">
            <div className="overflow-hidden rounded-xl border border-slate-200/80 bg-white flex-1 min-h-[220px]">
              <HeroMathAtlasArt className="h-full w-full object-cover" />
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
              <span className="font-medium text-slate-700">
                Foundations → Calculus &amp; Linear Algebra
              </span>
              <span className="font-mono tabular-nums text-blue-700">
                Day-by-day progression
              </span>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
