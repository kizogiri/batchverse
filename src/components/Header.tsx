import { User } from 'firebase/auth';
import {
  ArrowLeft,
  Box,
  GraduationCap,
  KeyRound,
  LogIn,
  Maximize2,
  Minimize2,
  ShieldCheck,
} from 'lucide-react';
import { PWAInstallButton } from '@/src/components/PWAInstallButton';
import { ClassroomData, SchoolGroupDoc } from '@/src/types/classroom';

interface HeaderProps {
  classroom: ClassroomData;
  activeGroup: SchoolGroupDoc | null;
  adminUser: User | null;
  isAdminMode: boolean;
  onAdminSignIn: () => void;
  onOpenInviteModal: () => void;
  onSwitchTo3D: () => void;
  onReturnToLobby: () => void;
  showFullscreenLandscapeButton?: boolean;
  isFullscreenLandscape?: boolean;
  onToggleFullscreenLandscape?: () => void;
}

export function Header({
  classroom,
  activeGroup,
  adminUser,
  isAdminMode,
  onAdminSignIn,
  onOpenInviteModal,
  onSwitchTo3D,
  onReturnToLobby,
  showFullscreenLandscapeButton = false,
  isFullscreenLandscape = false,
  onToggleFullscreenLandscape,
}: HeaderProps) {
  const claimedSeats = classroom.seats.filter((seat) => seat.occupant !== null);
  const totalSeats = classroom.seats.length;
  const uniqueCountries = new Set(
    claimedSeats
      .map((seat) => seat.occupant?.country.trim().toLowerCase())
      .filter((c): c is string => Boolean(c))
  ).size;

  return (
    <header className="@container shrink-0 sticky top-0 z-30 bg-[#FAF8F4]/95 backdrop-blur-md border-b border-stone-200/90">
      <div className="max-w-[1360px] mx-auto px-2.5 @md:px-4 @4xl:px-8 h-14 @2xl:h-16 flex items-center justify-between gap-2 @2xl:gap-4">
        {/* Zone 1: Back to Lobby + Brand */}
        <div className="flex items-center gap-1.5 @2xl:gap-2 shrink-0 min-w-0">
          <button
            type="button"
            onClick={onReturnToLobby}
            title="Switch school group or return to home"
            aria-label="Back to school lobby"
            className="w-8 h-8 rounded-lg border border-stone-200 bg-white hover:bg-stone-100 text-stone-600 hover:text-stone-900 flex items-center justify-center shrink-0 cursor-pointer transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div className="w-8 h-8 rounded-lg bg-[#1E3A2F] text-amber-50 hidden @2xl:flex items-center justify-center shadow-sm shrink-0">
            <GraduationCap className="w-4 h-4" />
          </div>
          <span
            className="text-sm @md:text-base @2xl:text-lg font-semibold tracking-tight text-stone-900 whitespace-nowrap shrink-0"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            BatchVerse
          </span>
        </div>

        {/* Zone 2: Active Classroom Identity & Live Occupancy Readout */}
        <div className="flex items-center justify-center gap-3 @4xl:gap-5 min-w-0 flex-1 px-1">
          {activeGroup && (
            <div className="min-w-0 text-center @4xl:text-left">
              <p
                className="text-xs @md:text-sm font-semibold text-stone-900 truncate leading-tight"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                {activeGroup.schoolName}
              </p>
              <p className="text-[10px] @md:text-[11px] font-mono text-stone-500 truncate leading-tight">
                {[activeGroup.classroomName, activeGroup.batchYear].filter(Boolean).join(' · ')}
              </p>
            </div>
          )}

          <div className="hidden @5xl:flex items-center gap-2 text-xs text-stone-600 font-mono tabular-nums whitespace-nowrap shrink-0 pl-4 border-l border-stone-200">
            <span className="font-semibold text-stone-900">
              {claimedSeats.length} / {totalSeats} Seats Claimed
            </span>
            <span aria-hidden="true" className="text-stone-400">
              ·
            </span>
            <span>
              {uniqueCountries} {uniqueCountries === 1 ? 'Country' : 'Countries'}
            </span>
          </div>
        </div>

        {/* Zone 3: 3D Room Toggle, Invite Code / Admin Status */}
        <div className="flex items-center gap-1.5 @2xl:gap-2 shrink-0">
          <PWAInstallButton compact />
          {showFullscreenLandscapeButton && onToggleFullscreenLandscape && (
            <button
              type="button"
              onClick={onToggleFullscreenLandscape}
              title={
                isFullscreenLandscape
                  ? 'Exit Fullscreen (Show Address Bar)'
                  : 'Hide Address Bar (Fullscreen)'
              }
              aria-label={
                isFullscreenLandscape
                  ? 'Exit Fullscreen'
                  : 'Enter Fullscreen'
              }
              className="w-8 h-8 rounded-lg border border-stone-200 bg-white hover:bg-stone-100 text-stone-700 flex items-center justify-center shrink-0 cursor-pointer transition-colors"
            >
              {isFullscreenLandscape ? (
                <Minimize2 className="w-3.5 h-3.5" />
              ) : (
                <Maximize2 className="w-3.5 h-3.5" />
              )}
            </button>
          )}

          <button
            type="button"
            onClick={onSwitchTo3D}
            title="Switch to interactive 3D virtual classroom"
            className="inline-flex items-center gap-1.5 px-2.5 @2xl:px-3 py-1.5 text-xs font-semibold bg-[#1E3A2F] hover:bg-[#162C23] text-amber-50 rounded-lg shadow-xs transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Box className="w-3.5 h-3.5 text-amber-200 shrink-0" />
            <span>3D Room</span>
          </button>

          {activeGroup && (
            <>
              <button
                type="button"
                onClick={onOpenInviteModal}
                title="View or share 5-digit classroom invite code"
                className="inline-flex items-center gap-1 @2xl:gap-1.5 px-2 @2xl:px-3 py-1.5 text-xs font-mono font-semibold bg-amber-100/90 hover:bg-amber-200/80 text-amber-950 rounded-lg border border-amber-900/15 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <KeyRound className="w-3.5 h-3.5 text-amber-800 shrink-0" />
                <span>{activeGroup.inviteCode}</span>
              </button>

              {isAdminMode ? (
                <button
                  type="button"
                  onClick={onOpenInviteModal}
                  className="inline-flex items-center gap-1 @4xl:gap-1.5 px-2 @4xl:px-3 py-1.5 text-xs font-semibold bg-[#1E3A2F] text-amber-50 hover:bg-[#162C23] rounded-lg whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <ShieldCheck className="w-3.5 h-3.5 text-amber-300" />
                  <span className="hidden @xl:inline">Admin</span>
                </button>
              ) : adminUser && adminUser.uid === activeGroup.adminUid ? (
                <button
                  type="button"
                  onClick={onAdminSignIn}
                  title="Switch to Admin Mode to edit any seat"
                  className="inline-flex items-center gap-1 @4xl:gap-1.5 px-2 @4xl:px-3 py-1.5 text-xs font-semibold bg-emerald-50 text-[#1E3A2F] border border-emerald-700/30 hover:bg-emerald-100 rounded-lg whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <ShieldCheck className="w-3.5 h-3.5 text-[#1E3A2F]" />
                  <span>Admin</span>
                </button>
              ) : !adminUser ? (
                <button
                  type="button"
                  onClick={onAdminSignIn}
                  title="Group creator admin login"
                  className="hidden @3xl:inline-flex items-center gap-1.5 px-2.5 @4xl:px-3 py-1.5 text-xs font-medium bg-white text-stone-700 border border-stone-300 hover:bg-stone-50 rounded-lg whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <LogIn className="w-3.5 h-3.5 text-stone-500" />
                  Admin Login
                </button>
              ) : null}
            </>
          )}
        </div>
      </div>
    </header>
  );
}
