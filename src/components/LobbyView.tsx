import { User } from 'firebase/auth';
import {
  ArrowRight,
  Copy,
  GraduationCap,
  LogIn,
  LogOut,
  Plus,
} from 'lucide-react';
import { FormEvent, useRef, useState } from 'react';
import heroClassroomImg from '@/src/assets/images/hero_virtual_classroom_1796444928784.jpg';
import { Footer } from '@/src/components/Footer';
import { PWAInstallButton } from '@/src/components/PWAInstallButton';
import { RecentGroupEntry, SchoolGroupDoc } from '@/src/types/classroom';

interface LobbyViewProps {
  adminUser: User | null;
  authReady: boolean;
  adminGroups: SchoolGroupDoc[];
  recentGroups: RecentGroupEntry[];
  onJoinByCode: (code: string) => Promise<string | null>;
  onOpenGroup: (groupId: string, entryMode: 'student' | 'admin') => void;
  onAdminSignIn: () => Promise<void>;
  onAdminSignOut: () => Promise<void>;
  onCreateGroup: (schoolName: string, classroomName: string, batchYear: string) => Promise<void>;
  onCopyText: (text: string, label: string) => void;
}

const HOW_IT_WORKS_STEPS = [
  {
    number: '01.',
    title: 'Create & share a 5-digit code',
    description:
      'Set up a private virtual classroom for any school grade, college department, or cohort and share a simple 5-digit invite code or link.',
  },
  {
    number: '02.',
    title: 'Claim your bench in 3D or 2D',
    description:
      'Classmates join without creating an account, pick their desk, select an avatar or photo, and secure their seat with a personal 4-digit PIN.',
  },
  {
    number: '03.',
    title: 'Write verified notes & tributes',
    description:
      'Leave authentic, PIN-verified memories on friends’ desks and post appreciation notes at the front podium for your favorite teachers.',
  },
];

export function LobbyView({
  adminUser,
  authReady,
  adminGroups,
  recentGroups,
  onJoinByCode,
  onOpenGroup,
  onAdminSignIn,
  onAdminSignOut,
  onCreateGroup,
  onCopyText,
}: LobbyViewProps) {
  const [inviteCode, setInviteCode] = useState('');
  const [joinError, setJoinError] = useState('');
  const [joining, setJoining] = useState(false);

  const [schoolName, setSchoolName] = useState('');
  const [classroomName, setClassroomName] = useState('');
  const [batchYear, setBatchYear] = useState('');
  const [creating, setCreating] = useState(false);
  const [createError, setCreateError] = useState('');
  const [signingIn, setSigningIn] = useState(false);
  const [heroImgError, setHeroImgError] = useState(false);

  const inviteInputRef = useRef<HTMLInputElement | null>(null);
  const createSectionRef = useRef<HTMLElement | null>(null);

  const handleJoinSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const digits = inviteCode.replace(/\D/g, '');
    if (digits.length !== 5) {
      setJoinError('Please enter a 5-digit numeric invite code.');
      return;
    }
    setJoinError('');
    setJoining(true);
    try {
      const errorMsg = await onJoinByCode(digits);
      if (errorMsg) setJoinError(errorMsg);
    } finally {
      setJoining(false);
    }
  };

  const handleCreateSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (
      schoolName.trim().length < 2 ||
      classroomName.trim().length < 1 ||
      batchYear.trim().length < 2
    ) {
      setCreateError('Please enter your School Name, Classroom Name, and Batch Year.');
      return;
    }
    setCreateError('');
    setCreating(true);
    try {
      await onCreateGroup(schoolName.trim(), classroomName.trim(), batchYear.trim());
      setSchoolName('');
      setClassroomName('');
      setBatchYear('');
    } catch (err) {
      setCreateError(
        err instanceof Error ? err.message : 'Could not create classroom group. Please try again.'
      );
    } finally {
      setCreating(false);
    }
  };

  const handleSignInClick = async () => {
    setSigningIn(true);
    setCreateError('');
    try {
      await onAdminSignIn();
    } catch {
      setCreateError('Sign-in popup was closed or blocked. Please try again.');
    } finally {
      setSigningIn(false);
    }
  };

  const focusJoinInput = () => {
    inviteInputRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    window.setTimeout(() => inviteInputRef.current?.focus(), 250);
  };

  const scrollToCreate = () => {
    createSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  const buildShareLink = (code: string) =>
    `${window.location.origin}${window.location.pathname}?code=${code}`;

  return (
    <div className="min-h-[calc(100svh+1px)] md:min-h-screen flex flex-col bg-[#F8F7F4] text-stone-900">
      {/* Clean 3-Zone Top Bar */}
      <header className="sticky top-0 z-30 bg-[#F8F7F4]/95 backdrop-blur-md border-b border-stone-200/80">
        <div className="max-w-6xl mx-auto px-3 sm:px-6 lg:px-8 h-14 sm:h-16 flex items-center justify-between gap-2 sm:gap-8">
          {/* Zone 1: Brand Wordmark */}
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="flex items-center gap-2 sm:gap-2.5 min-w-0 shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E3A2F]/40 rounded-lg"
          >
            <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-lg bg-[#1E3A2F] text-amber-50 flex items-center justify-center shrink-0">
              <GraduationCap className="w-4 h-4 sm:w-5 sm:h-5" />
            </div>
            <span
              className="text-base sm:text-xl font-semibold tracking-tight text-stone-900 whitespace-nowrap"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              BatchVerse
            </span>
          </a>

          {/* Zone 2: Clean Single-Line Navigation Links */}
          <nav
            aria-label="Primary"
            className="hidden md:flex items-center gap-7 text-sm font-medium text-stone-600"
          >
            <a
              href="#join"
              className="hover:text-stone-950 transition-colors whitespace-nowrap shrink-0"
            >
              Join Room
            </a>
            <a
              href="#create"
              className="hover:text-stone-950 transition-colors whitespace-nowrap shrink-0"
            >
              Create Group
            </a>
            <a
              href="#how-it-works"
              className="hover:text-stone-950 transition-colors whitespace-nowrap shrink-0"
            >
              How It Works
            </a>
          </nav>

          {/* Zone 3: Actions (Compact on Mobile so nothing clips) */}
          <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
            <PWAInstallButton />
            {adminUser ? (
              <div className="flex items-center gap-2 sm:gap-2.5">
                <span className="hidden lg:inline text-xs text-stone-500 truncate max-w-[160px]">
                  {adminUser.displayName || adminUser.email}
                </span>
                <button
                  type="button"
                  onClick={onAdminSignOut}
                  className="inline-flex items-center gap-1.5 px-2.5 sm:px-3.5 py-1.5 sm:py-2 text-xs font-medium text-stone-700 bg-white border border-stone-200/90 hover:border-stone-300 hover:bg-stone-50 rounded-lg cursor-pointer whitespace-nowrap transition-colors"
                >
                  <LogOut className="w-3.5 h-3.5 shrink-0" />
                  <span>Sign Out</span>
                </button>
              </div>
            ) : (
              <button
                type="button"
                disabled={!authReady || signingIn}
                onClick={handleSignInClick}
                className="inline-flex items-center gap-1.5 px-2.5 sm:px-3.5 py-1.5 sm:py-2 text-xs font-semibold text-stone-800 bg-white border border-stone-200/90 hover:border-stone-300 hover:bg-stone-50 rounded-lg cursor-pointer whitespace-nowrap disabled:opacity-60 transition-colors"
              >
                <LogIn className="w-3.5 h-3.5 shrink-0" />
                <span className="sm:hidden">Admin</span>
                <span className="hidden sm:inline">Admin Sign In</span>
              </button>
            )}
          </div>
        </div>
      </header>

      <main id="top" className="flex-1">
        {/* Editorial Hero Split */}
        <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 sm:pt-12 lg:pt-16 pb-10 sm:pb-14">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            {/* Hero Copy & Primary Actions */}
            <div className="lg:col-span-6 space-y-5">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-medium text-[#1E3A2F]">
                <span>Virtual Classrooms</span>
                <span aria-hidden="true" className="text-stone-400">
                  ·
                </span>
                <span className="text-stone-600">Current Classes &amp; Alumni Batches</span>
              </div>

              <h1
                className="text-[clamp(2.15rem,4vw,3.35rem)] font-semibold tracking-tight text-stone-950 leading-[1.08] text-balance"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                Claim your bench, stay connected with your classmates.
              </h1>

              <p className="text-[15px] sm:text-base text-stone-600 leading-relaxed max-w-xl">
                Interactive 3D and 2D virtual classrooms for any school, college, or cohort. Join
                with a 5-digit code, personalize your desk, and honor teachers at the chalkboard.
              </p>

              <div className="pt-1 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={focusJoinInput}
                  className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold bg-[#1E3A2F] hover:bg-[#162C23] text-amber-50 rounded-xl transition-colors cursor-pointer whitespace-nowrap"
                >
                  <span>Join with Code</span>
                  <ArrowRight className="w-4 h-4 shrink-0" />
                </button>
                <button
                  type="button"
                  onClick={scrollToCreate}
                  className="inline-flex items-center gap-1.5 px-4 py-3 text-sm font-semibold text-stone-800 hover:text-stone-950 bg-white border border-stone-200/90 hover:border-stone-300 rounded-xl transition-colors cursor-pointer whitespace-nowrap"
                >
                  <span>Create a Classroom</span>
                </button>
              </div>

              <div className="pt-1 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-stone-500">
                <span>No student login required</span>
                <span aria-hidden="true" className="text-stone-300">
                  ·
                </span>
                <span>4-digit PIN seat protection</span>
                <span aria-hidden="true" className="text-stone-300">
                  ·
                </span>
                <span>Installable web app</span>
              </div>
            </div>

            {/* Hero Architectural Visual */}
            <div className="lg:col-span-6">
              <div className="relative aspect-[16/10] sm:aspect-video w-full rounded-2xl overflow-hidden border border-stone-200/90 shadow-lg bg-[#1E3A2F]">
                {!heroImgError ? (
                  <img
                    src={heroClassroomImg}
                    alt="Sunlit wooden classroom with rows of oak desks and an emerald green chalkboard"
                    referrerPolicy="no-referrer"
                    onError={() => setHeroImgError(true)}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full chalkboard-surface flex flex-col items-center justify-center p-8 text-center">
                    <GraduationCap className="w-10 h-10 text-amber-100/90 mb-3" />
                    <p
                      className="text-xl font-semibold text-amber-50"
                      style={{ fontFamily: 'var(--font-display)' }}
                    >
                      BatchVerse Virtual Classroom
                    </p>
                  </div>
                )}

                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-stone-950/80 via-stone-950/35 to-transparent px-5 pt-10 pb-4">
                  <div className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-xs font-medium text-amber-50/95">
                    <span>Interactive 3D &amp; 2D View</span>
                    <span aria-hidden="true" className="text-amber-200/60">
                      ·
                    </span>
                    <span>Desk Memory Wall</span>
                    <span aria-hidden="true" className="text-amber-200/60">
                      ·
                    </span>
                    <span>Teachers’ Podium</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Primary Interactive Workspace: Join & Create */}
        <section
          aria-label="Enter or Create a Classroom"
          className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pb-14 sm:pb-18"
        >
          <div className="border-t border-stone-200/80 pt-10 sm:pt-12 grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-8 items-stretch">
            {/* Card 1: Student Zero-Login Join */}
            <section
              id="join"
              className="bg-white border border-stone-200/90 rounded-2xl p-6 sm:p-8 flex flex-col justify-between scroll-mt-20"
            >
              <div>
                <p className="text-xs font-medium text-[#1E3A2F] mb-1.5">
                  For Students &amp; Classmates
                </p>
                <h2
                  className="text-xl sm:text-2xl font-semibold tracking-tight text-stone-950"
                  style={{ fontFamily: 'var(--font-display)' }}
                >
                  Join Your Classroom
                </h2>
                <p className="text-sm text-stone-500 mt-1">
                  Enter the 5-digit invite code from your group admin. No account required.
                </p>

                <form onSubmit={handleJoinSubmit} className="mt-6 space-y-4">
                  <div>
                    <label
                      htmlFor="invite-code-input"
                      className="block text-xs font-semibold text-stone-700 mb-2"
                    >
                      5-Digit Classroom Invite Code
                    </label>
                    <input
                      ref={inviteInputRef}
                      id="invite-code-input"
                      type="text"
                      inputMode="numeric"
                      maxLength={5}
                      value={inviteCode}
                      onChange={(e) => {
                        setInviteCode(e.target.value.replace(/\D/g, '').slice(0, 5));
                        setJoinError('');
                      }}
                      placeholder="e.g., 48291"
                      className="w-full px-4 py-3.5 text-center text-2xl font-mono tabular-nums tracking-[0.35em] font-semibold bg-[#FAF9F6] focus:bg-white border border-stone-300 rounded-xl text-stone-900 placeholder:text-stone-300 placeholder:tracking-normal placeholder:text-base focus:outline-none focus:ring-2 focus:ring-[#1E3A2F]/25 focus:border-[#1E3A2F] transition-colors"
                    />
                    {joinError && (
                      <p className="text-xs text-rose-600 font-medium mt-2">{joinError}</p>
                    )}
                  </div>

                  <button
                    type="submit"
                    disabled={joining || inviteCode.length !== 5}
                    className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold bg-[#1E3A2F] hover:bg-[#162C23] disabled:opacity-50 text-amber-50 rounded-xl transition-colors cursor-pointer"
                  >
                    <span>{joining ? 'Finding Classroom...' : 'Enter Classroom'}</span>
                    <ArrowRight className="w-4 h-4 shrink-0" />
                  </button>
                </form>

                {/* Recently Visited Groups (Clean Hairline Rows, No Nested Cards) */}
                {recentGroups.length > 0 && (
                  <div className="mt-7 pt-6 border-t border-stone-200/80">
                    <p className="text-xs font-semibold text-stone-500 mb-2">Recently Visited</p>
                    <div className="divide-y divide-stone-100">
                      {recentGroups.map((item) => {
                        const ownsGroup = adminGroups.some((g) => g.id === item.groupId);
                        return (
                          <button
                            key={item.groupId}
                            type="button"
                            onClick={() => onOpenGroup(item.groupId, ownsGroup ? 'admin' : 'student')}
                            className="w-full py-3 px-2 -mx-2 rounded-lg hover:bg-stone-50 flex items-center justify-between gap-3 text-left transition-colors cursor-pointer group"
                          >
                            <div className="min-w-0">
                              <p className="text-sm font-semibold text-stone-900 truncate group-hover:text-[#1E3A2F] transition-colors">
                                {item.schoolName}
                              </p>
                              <p className="text-xs text-stone-500 truncate mt-0.5 tabular-nums">
                                {[item.classroomName, item.batchYear].filter(Boolean).join(' · ')} ·
                                Code{' '}
                                <span className="font-mono font-semibold text-stone-700">
                                  {item.inviteCode}
                                </span>
                              </p>
                            </div>
                            <ArrowRight className="w-4 h-4 text-stone-400 group-hover:text-stone-800 group-hover:translate-x-0.5 transition-all shrink-0" />
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            </section>

            {/* Card 2: Create a Classroom Group (Admin Sign-In) */}
            <section
              id="create"
              ref={createSectionRef}
              className="bg-white border border-stone-200/90 rounded-2xl p-6 sm:p-8 flex flex-col justify-between scroll-mt-20"
            >
              <div>
                <p className="text-xs font-medium text-[#1E3A2F] mb-1.5">
                  For Class Reps &amp; Admins
                </p>
                <h2
                  className="text-xl sm:text-2xl font-semibold tracking-tight text-stone-950"
                  style={{ fontFamily: 'var(--font-display)' }}
                >
                  Create a Classroom Group
                </h2>
                <p className="text-sm text-stone-500 mt-1">
                  Open to any school, college, grade, section, or cohort.
                </p>

                {!adminUser ? (
                  <div className="mt-6 space-y-5">
                    <p className="text-sm text-stone-600 leading-relaxed">
                      Sign in with Google to generate a private <strong>5-digit invite code</strong>
                      , manage chalkboard announcements, add subject teachers, and moderate desks.
                    </p>

                    {createError && (
                      <p className="text-xs text-rose-600 font-medium">{createError}</p>
                    )}

                    <button
                      type="button"
                      disabled={!authReady || signingIn}
                      onClick={handleSignInClick}
                      className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold bg-stone-900 hover:bg-stone-800 disabled:opacity-60 text-white rounded-xl transition-colors cursor-pointer"
                    >
                      <LogIn className="w-4 h-4 shrink-0" />
                      <span>{signingIn ? 'Signing in...' : 'Sign in with Google'}</span>
                    </button>
                  </div>
                ) : (
                  <div className="mt-6 space-y-6">
                    <form onSubmit={handleCreateSubmit} className="space-y-3.5">
                      <div>
                        <label
                          htmlFor="school-name-input"
                          className="block text-xs font-semibold text-stone-700 mb-1.5"
                        >
                          School / Institution Name <span className="text-rose-600">*</span>
                        </label>
                        <input
                          id="school-name-input"
                          type="text"
                          required
                          maxLength={100}
                          value={schoolName}
                          onChange={(e) => setSchoolName(e.target.value)}
                          placeholder="e.g., Silver Oak High School"
                          className="w-full px-3.5 py-2.5 text-sm bg-[#FAF9F6] focus:bg-white border border-stone-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1E3A2F]/25 focus:border-[#1E3A2F] transition-colors"
                        />
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                        <div>
                          <label
                            htmlFor="classroom-name-input"
                            className="block text-xs font-semibold text-stone-700 mb-1.5"
                          >
                            Class / Room Name <span className="text-rose-600">*</span>
                          </label>
                          <input
                            id="classroom-name-input"
                            type="text"
                            required
                            maxLength={60}
                            value={classroomName}
                            onChange={(e) => setClassroomName(e.target.value)}
                            placeholder="e.g., Class 8-B, BSc CS"
                            className="w-full px-3.5 py-2.5 text-sm bg-[#FAF9F6] focus:bg-white border border-stone-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1E3A2F]/25 focus:border-[#1E3A2F] transition-colors"
                          />
                        </div>
                        <div>
                          <label
                            htmlFor="batch-year-input"
                            className="block text-xs font-semibold text-stone-700 mb-1.5"
                          >
                            Batch / Year <span className="text-rose-600">*</span>
                          </label>
                          <input
                            id="batch-year-input"
                            type="text"
                            required
                            maxLength={40}
                            value={batchYear}
                            onChange={(e) => setBatchYear(e.target.value)}
                            placeholder="e.g., Batch of 2026"
                            className="w-full px-3.5 py-2.5 text-sm bg-[#FAF9F6] focus:bg-white border border-stone-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1E3A2F]/25 focus:border-[#1E3A2F] transition-colors"
                          />
                        </div>
                      </div>

                      {createError && (
                        <p className="text-xs text-rose-600 font-medium">{createError}</p>
                      )}

                      <button
                        type="submit"
                        disabled={creating}
                        className="w-full inline-flex items-center justify-center gap-1.5 px-5 py-3 text-sm font-semibold bg-[#1E3A2F] hover:bg-[#162C23] disabled:opacity-60 text-amber-50 rounded-xl transition-colors cursor-pointer"
                      >
                        <Plus className="w-4 h-4 shrink-0" />
                        <span>
                          {creating
                            ? 'Generating 5-Digit Code...'
                            : 'Create Classroom & Generate Code'}
                        </span>
                      </button>
                    </form>

                    {/* Admin's Created Classroom Groups (Clean Hairline List) */}
                    {adminGroups.length > 0 && (
                      <div className="pt-5 border-t border-stone-200/80">
                        <p className="text-xs font-semibold text-stone-500 mb-2 tabular-nums">
                          Your Classroom Groups ({adminGroups.length})
                        </p>
                        <div className="divide-y divide-stone-100 max-h-56 overflow-y-auto pr-1">
                          {adminGroups.map((group) => (
                            <div
                              key={group.id}
                              className="py-3 flex items-center justify-between gap-3"
                            >
                              <div className="min-w-0">
                                <p className="text-sm font-semibold text-stone-900 truncate">
                                  {group.schoolName}
                                </p>
                                <p className="text-xs text-stone-500 truncate mt-0.5 tabular-nums">
                                  {[group.classroomName, group.batchYear]
                                    .filter(Boolean)
                                    .join(' · ')}{' '}
                                  · Code{' '}
                                  <span className="font-mono font-semibold text-[#1E3A2F]">
                                    {group.inviteCode}
                                  </span>
                                </p>
                              </div>
                              <div className="flex items-center gap-1.5 shrink-0">
                                <button
                                  type="button"
                                  onClick={() =>
                                    onCopyText(
                                      buildShareLink(group.inviteCode),
                                      `Invite link (${group.inviteCode})`
                                    )
                                  }
                                  title="Copy invite link"
                                  aria-label={`Copy invite link for ${group.schoolName}`}
                                  className="p-2 text-stone-600 hover:text-stone-900 bg-stone-50 hover:bg-stone-100 border border-stone-200/80 rounded-lg cursor-pointer transition-colors"
                                >
                                  <Copy className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => onOpenGroup(group.id, 'admin')}
                                  className="px-3.5 py-1.5 text-xs font-semibold bg-[#1E3A2F] hover:bg-[#162C23] text-amber-50 rounded-lg cursor-pointer transition-colors whitespace-nowrap"
                                >
                                  Open
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </section>
          </div>
        </section>

        {/* Quiet Editorial How-It-Works Strip */}
        <section
          id="how-it-works"
          className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pb-16 sm:pb-20 scroll-mt-20"
        >
          <div className="border-t border-stone-200/80 pt-10 sm:pt-14">
            <div className="max-w-xl">
              <p className="text-xs font-medium text-[#1E3A2F] mb-1.5">How It Works</p>
              <h2
                className="text-2xl sm:text-3xl font-semibold tracking-tight text-stone-950 text-balance"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                Designed for effortless reunions and active classrooms.
              </h2>
            </div>

            <div className="mt-8 sm:mt-10 grid grid-cols-1 md:grid-cols-3 gap-8 lg:gap-10">
              {HOW_IT_WORKS_STEPS.map((step) => (
                <div key={step.number} className="space-y-2">
                  <p className="text-xs font-mono font-semibold text-[#1E3A2F] tabular-nums">
                    {step.number}
                  </p>
                  <h3 className="text-base font-semibold text-stone-900">{step.title}</h3>
                  <p className="text-sm text-stone-600 leading-relaxed">{step.description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>

      <Footer showLegalLinks />
    </div>
  );
}
