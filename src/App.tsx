import { onAuthStateChanged, User } from 'firebase/auth';
import { FocusEvent, lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { EditChalkboardModal, TeacherFormModal } from '@/src/components/AdminModals';
import { ChalkboardStage } from '@/src/components/ChalkboardStage';
import { ClaimSeatModal } from '@/src/components/ClaimSeatModal';
import { ClassroomSeatingGrid } from '@/src/components/ClassroomSeatingGrid';
import { ClassroomToolbar, SeatFilter } from '@/src/components/ClassroomToolbar';
import { Footer } from '@/src/components/Footer';
import { Header } from '@/src/components/Header';
import { InviteCodeModal } from '@/src/components/InviteCodeModal';
import { LobbyView } from '@/src/components/LobbyView';
import { OfflineIndicator } from '@/src/components/OfflineIndicator';
import { SeatPinModal } from '@/src/components/SeatPinModal';
import { StudentIdModal } from '@/src/components/StudentIdModal';
import { TeacherTributeModal } from '@/src/components/TeacherTributeModal';
import { ToastStack } from '@/src/components/Toast';
import { auth } from '@/src/firebase';
import { useMobileLandscape } from '@/src/hooks/useMobileLandscape';
import { useRotatedTouchScroll } from '@/src/hooks/useRotatedTouchScroll';
import {
  addCloudGraffiti,
  addCloudTeacherNote,
  adminResetSeatPin,
  claimCloudSeat,
  CloudSeatRecord,
  createSchoolGroup,
  deleteCloudGraffiti,
  deleteCloudTeacher,
  deleteCloudTeacherNote,
  lookupGroupByInviteCode,
  makeSeatDocId,
  moveCloudSeat,
  regenerateInviteCode,
  saveCloudTeacher,
  signInAdminWithGoogle,
  signOutAdmin,
  subscribeAdminGroups,
  subscribeToGroup,
  subscribeToGroupSeats,
  subscribeToGroupTeachers,
  subscribeToSeatGraffiti,
  subscribeToTeacherNotes,
  toggleGroupLock,
  updateCloudChalkboard,
  updateCloudClassroomTheme,
  updateCloudSeat,
  updateCloudSeatCount,
  vacateCloudSeat,
  verifySeatPin,
} from '@/src/services/classroomService';
import { getFriendlyFirestoreMessage } from '@/src/services/firestoreErrors';
import {
  AmbienceModeId,
  ChalkboardConfig,
  ClaimedSeatOption,
  ClassroomData,
  ClassroomThemeId,
  DeskGraffitiNote,
  GradeId,
  RecentGroupEntry,
  SchoolGroupDoc,
  StudentProfile,
  StudentSeat,
  TeacherAppreciationNote,
  TeacherProfile,
  ToastItem,
  VerifiedAuthorIdentity,
} from '@/src/types/classroom';
import { classroomAudio } from '@/src/utils/classroomAudio';
import { getClassroomTheme, resolveClassroomTheme } from '@/src/utils/classroomCustomization';
import { getSeatZoneLabel } from '@/src/utils/locationTime';
import {
  clearAllSessionSeatPins,
  getRecentGroups,
  getSavedGroupSeatPins,
  isValidFiveDigitCode,
  removeSeatPinHash,
  saveRecentGroup,
} from '@/src/utils/pinCrypto';

type ViewMode = 'lobby' | 'cloud';

const Classroom3DView = lazy(() => import('@/src/components/Classroom3DView'));

export default function App() {
  const {
    isPortraitPhone,
    isCompactLandscape,
    viewportWidth,
    viewportHeight,
    visualWidth,
    visualHeight,
    visualOffsetTop,
    visualOffsetLeft,
    isKeyboardOpen,
    canFullscreen,
    isFullscreen,
    exitClassroomFullscreen,
    toggleFullscreenLandscape,
  } = useMobileLandscape();
  const stageRef = useRef<HTMLDivElement | null>(null);
  const modalLayerRef = useRef<HTMLDivElement | null>(null);

  // Navigation & Auth State
  const [viewMode, setViewMode] = useState<ViewMode>('lobby');
  useRotatedTouchScroll(stageRef, isPortraitPhone && viewMode === 'cloud');
  const [adminUser, setAdminUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [adminGroups, setAdminGroups] = useState<SchoolGroupDoc[]>([]);
  const [recentGroups, setRecentGroups] = useState<RecentGroupEntry[]>(() => getRecentGroups());

  // Live Cloud Group State
  const [activeGroupId, setActiveGroupId] = useState<string | null>(null);
  const [activeGroup, setActiveGroup] = useState<SchoolGroupDoc | null>(null);
  const [cloudLoading, setCloudLoading] = useState(false);
  const [cloudSeats, setCloudSeats] = useState<CloudSeatRecord[]>([]);
  const [cloudTeachers, setCloudTeachers] = useState<TeacherProfile[]>([]);
  const [cloudSeatGraffiti, setCloudSeatGraffiti] = useState<DeskGraffitiNote[]>([]);
  const [cloudTeacherNotes, setCloudTeacherNotes] = useState<TeacherAppreciationNote[]>([]);
  const [savedPinMap, setSavedPinMap] = useState<Record<string, string>>({});
  const [preferredAuthorSeatId, setPreferredAuthorSeatId] = useState<string | null>(null);
  const [cloudEntryMode, setCloudEntryMode] = useState<'student' | 'admin'>('student');

  // Single Classroom UI State (uses 'grade10' internally for backwards compatibility with existing Firestore groups)
  const primaryRoomId: GradeId = 'grade10';
  const [classroomLayout, setClassroomLayout] = useState<'3d' | '2d'>('3d');
  const [searchQuery, setSearchQuery] = useState('');
  const [seatFilter, setSeatFilter] = useState<SeatFilter>('all');
  const [localThemeOverride, setLocalThemeOverride] = useState<ClassroomThemeId | null>(null);
  const [ambienceMode, setAmbienceMode] = useState<AmbienceModeId>('off');
  const [ambienceVolume, setAmbienceVolume] = useState(0.55);

  // Modals
  const [showInviteModal, setShowInviteModal] = useState(false);
  const [showChalkboardModal, setShowChalkboardModal] = useState(false);
  const [claimingSeatId, setClaimingSeatId] = useState<string | null>(null);
  const [inspectingSeatId, setInspectingSeatId] = useState<string | null>(null);
  const [movingSeatId, setMovingSeatId] = useState<string | null>(null);
  const [inspectingTeacherId, setInspectingTeacherId] = useState<string | null>(null);
  const [editingTeacher, setEditingTeacher] = useState<TeacherProfile | null | undefined>(
    undefined
  );
  const [pinPromptState, setPinPromptState] = useState<{
    mode: 'unlock' | 'admin-reset';
    seat: StudentSeat;
  } | null>(null);

  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const pushToast = useCallback((message: string, tone: ToastItem['tone'] = 'success') => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setToasts((prev) => [...prev, { id, message, tone }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((item) => item.id !== id));
    }, 3500);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const handleCopyText = useCallback(
    async (text: string, label: string) => {
      try {
        await navigator.clipboard.writeText(text);
        pushToast(`${label} copied to clipboard`);
      } catch {
        pushToast(`${label}: ${text}`, 'info');
      }
    },
    [pushToast]
  );

  // Listen to Firebase Auth state for Group Admins
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (user) => {
      setAdminUser(user);
      setAuthReady(true);
    });
    return () => unsub();
  }, []);

  // Subscribe to Admin's created school groups when signed in
  useEffect(() => {
    if (!adminUser) {
      setAdminGroups([]);
      return;
    }
    const unsub = subscribeAdminGroups(
      adminUser.uid,
      (groups) => setAdminGroups(groups),
      () => {
        pushToast('Could not load your school groups.', 'warning');
      }
    );
    return () => unsub();
  }, [adminUser, pushToast]);

  // Auto-join if URL contains ?code=12345
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const code = params.get('code')?.trim();
    if (!code || !isValidFiveDigitCode(code)) return;

    let cancelled = false;
    setCloudLoading(true);
    lookupGroupByInviteCode(code)
      .then((found) => {
        if (cancelled) return;
        if (found && found.groupId) {
          const savedMode = window.sessionStorage.getItem(
            `batchverse_entry_mode_${found.groupId}`
          );
          const nextEntryMode: 'student' | 'admin' =
            savedMode === 'admin' ? 'admin' : 'student';
          if (nextEntryMode === 'student') {
            clearAllSessionSeatPins();
            setSavedPinMap({});
          }
          setCloudEntryMode(nextEntryMode);
          saveRecentGroup({
            groupId: found.groupId,
            inviteCode: found.code,
            schoolName: found.schoolName,
            classroomName: found.classroomName,
            batchYear: found.batchYear,
          });
          setRecentGroups(getRecentGroups());
          setActiveGroupId(found.groupId);
          setViewMode('cloud');
        } else {
          pushToast(`Invite code ${code} was not found.`, 'warning');
        }
      })
      .catch(() => {
        if (!cancelled) pushToast('Could not look up that invite code.', 'warning');
      })
      .finally(() => {
        if (!cancelled) setCloudLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [pushToast]);

  // Subscribe to active Cloud Group, Seats, and Teachers
  useEffect(() => {
    if (viewMode !== 'cloud' || !activeGroupId) {
      setActiveGroup(null);
      setCloudSeats([]);
      setCloudTeachers([]);
      setSavedPinMap({});
      return;
    }

    setCloudLoading(true);
    setSavedPinMap(getSavedGroupSeatPins(activeGroupId));

    const unsubGroup = subscribeToGroup(
      activeGroupId,
      (group) => {
        setActiveGroup(group);
        setCloudLoading(false);
        if (group) {
          saveRecentGroup({
            groupId: group.id,
            inviteCode: group.inviteCode,
            schoolName: group.schoolName,
            classroomName: group.classroomName,
            batchYear: group.batchYear,
          });
          setRecentGroups(getRecentGroups());
          const url = new URL(window.location.href);
          url.searchParams.set('code', group.inviteCode);
          window.history.replaceState({}, '', url.toString());
        } else {
          pushToast('This school classroom no longer exists.', 'warning');
          setViewMode('lobby');
          setActiveGroupId(null);
        }
      },
      () => {
        setCloudLoading(false);
        pushToast('Unable to connect to this classroom.', 'warning');
      }
    );

    const unsubSeats = subscribeToGroupSeats(
      activeGroupId,
      (records) => setCloudSeats(records),
      () => pushToast('Error loading classroom seats.', 'warning')
    );

    const unsubTeachers = subscribeToGroupTeachers(
      activeGroupId,
      (teachers) => setCloudTeachers(teachers),
      () => pushToast('Error loading subject teachers.', 'warning')
    );

    return () => {
      unsubGroup();
      unsubSeats();
      unsubTeachers();
    };
  }, [viewMode, activeGroupId, pushToast]);

  // Subscribe to Desk Graffiti for the currently inspected seat (Cloud Mode)
  useEffect(() => {
    if (viewMode !== 'cloud' || !activeGroupId || !inspectingSeatId) {
      setCloudSeatGraffiti([]);
      return;
    }
    const unsub = subscribeToSeatGraffiti(
      activeGroupId,
      inspectingSeatId,
      (notes) => setCloudSeatGraffiti(notes),
      () => setCloudSeatGraffiti([])
    );
    return () => unsub();
  }, [viewMode, activeGroupId, inspectingSeatId]);

  // Subscribe to Appreciation Notes for the currently inspected teacher (Cloud Mode)
  useEffect(() => {
    if (viewMode !== 'cloud' || !activeGroupId || !inspectingTeacherId) {
      setCloudTeacherNotes([]);
      return;
    }
    const unsub = subscribeToTeacherNotes(
      activeGroupId,
      inspectingTeacherId,
      (notes) => setCloudTeacherNotes(notes),
      () => setCloudTeacherNotes([])
    );
    return () => unsub();
  }, [viewMode, activeGroupId, inspectingTeacherId]);

  // Close active modal on Escape
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      if (pinPromptState) setPinPromptState(null);
      else if (editingTeacher !== undefined) setEditingTeacher(undefined);
      else if (showInviteModal) setShowInviteModal(false);
      else if (showChalkboardModal) setShowChalkboardModal(false);
      else if (claimingSeatId) setClaimingSeatId(null);
      else if (inspectingSeatId) setInspectingSeatId(null);
      else if (inspectingTeacherId) setInspectingTeacherId(null);
      else if (movingSeatId) setMovingSeatId(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    pinPromptState,
    editingTeacher,
    showInviteModal,
    showChalkboardModal,
    claimingSeatId,
    inspectingSeatId,
    inspectingTeacherId,
    movingSeatId,
  ]);

  // Build ClassroomData for the group's single virtual classroom
  const currentClassroom: ClassroomData = useMemo(() => {
    const seatCount = activeGroup?.grade10SeatCount ?? 20;

    const fallbackTitle = activeGroup?.classroomName
      ? `${activeGroup.schoolName} — ${activeGroup.classroomName}`
      : activeGroup?.schoolName ?? 'Loading Classroom...';

    const chalkboard: ChalkboardConfig = activeGroup?.grade10Chalkboard ?? {
      title: fallbackTitle,
      year: activeGroup?.batchYear ?? '',
      announcement: '',
    };

    const occupiedByNum = new Map<number, CloudSeatRecord>();
    for (const rec of cloudSeats) {
      if (rec.grade === primaryRoomId) {
        occupiedByNum.set(rec.seatNumber, rec);
      }
    }

    const seats: StudentSeat[] = Array.from({ length: seatCount }, (_, idx) => {
      const seatNumber = idx + 1;
      const docId = makeSeatDocId(primaryRoomId, seatNumber);
      const found = occupiedByNum.get(seatNumber);
      return {
        id: docId,
        seatNumber,
        occupant: found ? found.profile : null,
      };
    });

    const teachers = cloudTeachers.filter((t) => (t.grade ?? primaryRoomId) === primaryRoomId);

    const classroomLabel = activeGroup?.classroomName
      ? `${activeGroup.classroomName}${activeGroup.batchYear ? ` · ${activeGroup.batchYear}` : ''}`
      : activeGroup?.batchYear || activeGroup?.schoolName || 'Virtual Classroom';

    return {
      id: primaryRoomId,
      label: classroomLabel,
      chalkboard,
      teachers,
      seats,
    };
  }, [activeGroup, cloudSeats, cloudTeachers]);

  const isGroupOwner = Boolean(
    viewMode === 'cloud' &&
      adminUser &&
      activeGroup &&
      adminUser.uid === activeGroup.adminUid
  );
  const isAdminMode = Boolean(isGroupOwner && cloudEntryMode === 'admin');
  const classroomShortLabel =
    activeGroup?.classroomName || activeGroup?.batchYear || 'Classroom';

  const canModifySeat = useCallback(
    (seatId: string) => {
      if (isAdminMode) return true;
      return Boolean(savedPinMap[seatId]);
    },
    [isAdminMode, savedPinMap]
  );

  const claimedSeatOptions: ClaimedSeatOption[] = useMemo(() => {
    return cloudSeats
      .filter((rec) => rec.grade === primaryRoomId)
      .sort((a, b) => a.seatNumber - b.seatNumber)
      .map((rec) => ({
        seatId: rec.id,
        fullName: rec.profile.fullName,
        seatLabel: `Seat #${String(rec.seatNumber).padStart(2, '0')}`,
      }));
  }, [cloudSeats]);

  const verifiedAuthor: VerifiedAuthorIdentity | null = useMemo(() => {
    const unlockedSeats = cloudSeats.filter(
      (rec) => rec.grade === primaryRoomId && Boolean(savedPinMap[rec.id])
    );
    if (unlockedSeats.length > 0) {
      const chosen =
        (preferredAuthorSeatId
          ? unlockedSeats.find((rec) => rec.id === preferredAuthorSeatId)
          : undefined) ?? unlockedSeats[0];

      if (chosen) {
        return {
          displayName: chosen.profile.fullName,
          seatId: chosen.id,
          seatLabel: `Seat #${String(chosen.seatNumber).padStart(2, '0')}`,
          pinHash: savedPinMap[chosen.id],
        };
      }
    }

    if (isAdminMode && activeGroup) {
      return {
        displayName: activeGroup.adminName,
        isAdmin: true,
      };
    }

    return null;
  }, [cloudSeats, savedPinMap, preferredAuthorSeatId, isAdminMode, activeGroup]);

  const searchMatchCount = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return 0;
    return currentClassroom.seats.filter((seat) => {
      if (!seat.occupant) return false;
      const { fullName, nickname, city, country, profession } = seat.occupant;
      return (
        fullName.toLowerCase().includes(q) ||
        (nickname?.toLowerCase().includes(q) ?? false) ||
        city.toLowerCase().includes(q) ||
        country.toLowerCase().includes(q) ||
        profession.toLowerCase().includes(q)
      );
    }).length;
  }, [currentClassroom.seats, searchQuery]);

  const claimingSeat = useMemo(() => {
    if (!claimingSeatId) return null;
    const index = currentClassroom.seats.findIndex((s) => s.id === claimingSeatId);
    if (index === -1) return null;
    return {
      seat: currentClassroom.seats[index],
      zoneLabel: getSeatZoneLabel(index, currentClassroom.seats.length),
    };
  }, [claimingSeatId, currentClassroom.seats]);

  const inspectingSeat = useMemo(() => {
    if (!inspectingSeatId) return null;
    const index = currentClassroom.seats.findIndex((s) => s.id === inspectingSeatId);
    if (index === -1) return null;
    return {
      seat: currentClassroom.seats[index],
      zoneLabel: getSeatZoneLabel(index, currentClassroom.seats.length),
    };
  }, [inspectingSeatId, currentClassroom.seats]);

  const inspectingTeacher = useMemo(() => {
    if (!inspectingTeacherId) return null;
    const found = currentClassroom.teachers.find((t) => t.id === inspectingTeacherId);
    if (!found) return null;
    return { ...found, appreciationNotes: cloudTeacherNotes };
  }, [inspectingTeacherId, currentClassroom.teachers, cloudTeacherNotes]);

  const hasOpenModal = Boolean(
    claimingSeat ||
      (inspectingSeat && inspectingSeat.seat.occupant) ||
      (pinPromptState && pinPromptState.seat.occupant) ||
      (showInviteModal && activeGroup) ||
      inspectingTeacher ||
      showChalkboardModal ||
      editingTeacher !== undefined
  );

  // When typing inside an upright portrait modal, smoothly scroll the focused input into view above the OS keyboard
  const handleModalFocusCapture = useCallback(
    (e: FocusEvent<HTMLDivElement>) => {
      if (!isPortraitPhone) return;
      const target = e.target;
      if (!(target instanceof HTMLElement)) return;
      const isInteractiveInput =
        target instanceof HTMLTextAreaElement ||
        target instanceof HTMLSelectElement ||
        (target instanceof HTMLInputElement &&
          ![
            'button',
            'submit',
            'reset',
            'checkbox',
            'radio',
            'file',
            'range',
            'color',
            'hidden',
          ].includes(target.type));
      if (!isInteractiveInput) return;

      const scrollTarget = () => {
        try {
          target.scrollIntoView({ block: 'center', behavior: 'smooth' });
        } catch {
          // Ignore scroll errors
        }
      };
      window.setTimeout(scrollTarget, 160);
      window.setTimeout(scrollTarget, 360);
    },
    [isPortraitPhone]
  );

  // Always exit fullscreen and stop classroom audio if user returns to the lobby
  useEffect(() => {
    if (viewMode === 'lobby') {
      void exitClassroomFullscreen();
      setLocalThemeOverride(null);
      setAmbienceMode('off');
      classroomAudio.setMode('off');
    }
  }, [viewMode, exitClassroomFullscreen]);

  // Dispose procedural Web Audio engine on unmount
  useEffect(() => {
    return () => {
      classroomAudio.dispose();
    };
  }, []);

  // Reset local theme preview when switching classrooms
  useEffect(() => {
    setLocalThemeOverride(null);
  }, [activeGroupId]);

  const effectiveClassroomTheme: ClassroomThemeId =
    localThemeOverride ?? resolveClassroomTheme(activeGroup?.classroomTheme);

  const handleChangeAmbienceMode = useCallback((mode: AmbienceModeId) => {
    setAmbienceMode(mode);
    classroomAudio.setMode(mode);
  }, []);

  const handleChangeAmbienceVolume = useCallback((volume: number) => {
    setAmbienceVolume(volume);
    classroomAudio.setVolume(volume);
  }, []);

  // Keep browser tab title synchronized with the active classroom
  useEffect(() => {
    if (viewMode === 'cloud' && activeGroup) {
      const roomPart = [activeGroup.schoolName, activeGroup.classroomName]
        .filter(Boolean)
        .join(' · ');
      document.title = `${roomPart} | BatchVerse`;
    } else {
      document.title = 'BatchVerse — Virtual Classroom';
    }
  }, [viewMode, activeGroup]);

  // ============================================================================
  // Lobby & Navigation Handlers
  // ============================================================================
  const handleReturnToLobby = () => {
    void exitClassroomFullscreen();
    clearAllSessionSeatPins();
    setSavedPinMap({});
    setPreferredAuthorSeatId(null);
    setCloudEntryMode('student');
    setViewMode('lobby');
    setActiveGroupId(null);
    setClaimingSeatId(null);
    setInspectingSeatId(null);
    setMovingSeatId(null);
    setInspectingTeacherId(null);
    setSearchQuery('');
    const url = new URL(window.location.href);
    url.searchParams.delete('code');
    window.history.replaceState({}, '', url.toString());
    window.scrollTo(0, 0);
  };

  const handleJoinByCode = async (code: string): Promise<string | null> => {
    try {
      const found = await lookupGroupByInviteCode(code);
      if (!found || !found.groupId) {
        return `No school classroom found with invite code ${code}. Double-check the 5 digits.`;
      }
      // Joining via 5-digit invite code starts in Student Mode so students (or admins previewing) see locked seats
      clearAllSessionSeatPins();
      setSavedPinMap({});
      window.sessionStorage.setItem(`batchverse_entry_mode_${found.groupId}`, 'student');
      setCloudEntryMode('student');
      saveRecentGroup({
        groupId: found.groupId,
        inviteCode: found.code,
        schoolName: found.schoolName,
        classroomName: found.classroomName,
        batchYear: found.batchYear,
      });
      setRecentGroups(getRecentGroups());
      setActiveGroupId(found.groupId);
      setViewMode('cloud');
      pushToast(
        found.classroomName
          ? `Entered ${found.schoolName} — ${found.classroomName}`
          : `Entered ${found.schoolName}`
      );
      return null;
    } catch {
      return 'Unable to reach the classroom server right now. Please try again.';
    }
  };

  const handleOpenGroup = (groupId: string, entryMode: 'student' | 'admin') => {
    if (entryMode === 'student') {
      clearAllSessionSeatPins();
      setSavedPinMap({});
    }
    window.sessionStorage.setItem(`batchverse_entry_mode_${groupId}`, entryMode);
    setCloudEntryMode(entryMode);
    setActiveGroupId(groupId);
    setViewMode('cloud');
  };

  const handleEnableAdminMode = () => {
    if (activeGroup && adminUser && adminUser.uid === activeGroup.adminUid) {
      window.sessionStorage.setItem(`batchverse_entry_mode_${activeGroup.id}`, 'admin');
      setCloudEntryMode('admin');
      pushToast('Admin Mode enabled — you can now edit, move, or vacate any seat');
      return;
    }
    handleAdminSignIn().catch(() =>
      pushToast('Google Sign-In popup was cancelled.', 'info')
    );
  };

  const handleAdminSignIn = async () => {
    const user = await signInAdminWithGoogle();
    if (activeGroupId) {
      window.sessionStorage.setItem(`batchverse_entry_mode_${activeGroupId}`, 'admin');
    }
    setCloudEntryMode('admin');
    pushToast(`Signed in as ${user.displayName || user.email}`);
  };

  const handleAdminSignOut = async () => {
    try {
      await signOutAdmin();
      clearAllSessionSeatPins();
      setSavedPinMap({});
      setPreferredAuthorSeatId(null);
      if (activeGroupId) {
        window.sessionStorage.setItem(`batchverse_entry_mode_${activeGroupId}`, 'student');
      }
      setCloudEntryMode('student');
      pushToast('Signed out', 'info');
    } catch {
      pushToast('Could not sign out right now. Please try again.', 'warning');
    }
  };

  const handleCreateGroup = async (
    schoolName: string,
    classroomName: string,
    batchYear: string
  ) => {
    if (!adminUser) {
      throw new Error('Please sign in with Google first.');
    }
    const created = await createSchoolGroup({
      schoolName,
      classroomName,
      batchYear,
      adminUser,
    });
    saveRecentGroup({
      groupId: created.id,
      inviteCode: created.inviteCode,
      schoolName: created.schoolName,
      classroomName: created.classroomName,
      batchYear: created.batchYear,
    });
    setRecentGroups(getRecentGroups());
    window.sessionStorage.setItem(`batchverse_entry_mode_${created.id}`, 'admin');
    setCloudEntryMode('admin');
    setActiveGroupId(created.id);
    setViewMode('cloud');
    setShowInviteModal(true);
    pushToast(`Classroom created! 5-digit Invite Code: ${created.inviteCode}`);
  };

  // ============================================================================
  // Classroom Action Handlers
  // ============================================================================
  const handleSaveSeat = async (
    seatId: string,
    profile: StudentProfile,
    pin4Digits?: string
  ) => {
    if (!activeGroupId) return;
    const seat = currentClassroom.seats.find((s) => s.id === seatId);
    if (!seat) return;

    if (seat.occupant === null) {
      if (!pin4Digits) {
        throw new Error('Please enter a 4-digit Edit PIN to claim this seat.');
      }
      const { pinHash } = await claimCloudSeat({
        groupId: activeGroupId,
        grade: primaryRoomId,
        seatNumber: seat.seatNumber,
        profile,
        pin4Digits,
      });
      setSavedPinMap((prev) => ({ ...prev, [seatId]: pinHash }));
      setPreferredAuthorSeatId(seatId);
      setClaimingSeatId(null);
      pushToast(
        `Seat #${String(seat.seatNumber).padStart(2, '0')} claimed & locked with your 4-digit PIN!`
      );
    } else {
      if (!canModifySeat(seatId)) {
        throw new Error('Only this student (with their 4-digit PIN) can edit this seat.');
      }
      await updateCloudSeat({
        groupId: activeGroupId,
        seatId,
        profile,
        pinHash: savedPinMap[seatId] ?? null,
        isAdmin: isAdminMode,
      });
      setClaimingSeatId(null);
      pushToast(`${profile.fullName}'s desk updated!`);
    }
  };

  const handleVacateSeat = async (seatId: string) => {
    if (!canModifySeat(seatId)) {
      pushToast('You can only vacate your own seat.', 'warning');
      return;
    }

    if (!activeGroupId) return;
    try {
      await vacateCloudSeat({
        groupId: activeGroupId,
        seatId,
        pinHash: savedPinMap[seatId] ?? null,
        isAdmin: isAdminMode,
      });
      setSavedPinMap((prev) => {
        const next = { ...prev };
        delete next[seatId];
        return next;
      });
      setPreferredAuthorSeatId((prev) => (prev === seatId ? null : prev));
      setInspectingSeatId(null);
      pushToast('Desk vacated and open for claiming', 'info');
    } catch {
      pushToast('Could not vacate seat. Please verify your 4-digit Edit PIN.', 'warning');
    }
  };

  const handleMoveSeat = async (fromSeatId: string, toSeatId: string) => {
    if (fromSeatId === toSeatId) {
      setMovingSeatId(null);
      return;
    }

    const sourceSeat = currentClassroom.seats.find((s) => s.id === fromSeatId);
    const targetSeat = currentClassroom.seats.find((s) => s.id === toSeatId);

    if (!sourceSeat || !sourceSeat.occupant || !targetSeat) {
      setMovingSeatId(null);
      return;
    }

    if (targetSeat.occupant !== null) {
      pushToast(
        `Seat #${String(targetSeat.seatNumber).padStart(2, '0')} is already occupied — choose a vacant seat`,
        'info'
      );
      return;
    }

    if (!activeGroupId) return;
    if (!canModifySeat(fromSeatId)) {
      pushToast('You can only move your own seat.', 'warning');
      setMovingSeatId(null);
      return;
    }

    try {
      const existingPinHash = savedPinMap[fromSeatId] ?? null;
      const { toSeatId: newId, generatedAdminPin } = await moveCloudSeat({
        groupId: activeGroupId,
        grade: primaryRoomId,
        fromSeatId,
        toSeatNumber: targetSeat.seatNumber,
        profile: sourceSeat.occupant,
        pinHash: existingPinHash,
        isAdmin: isAdminMode,
      });

      if (existingPinHash) {
        setSavedPinMap((prev) => {
          const next = { ...prev };
          delete next[fromSeatId];
          next[newId] = existingPinHash;
          return next;
        });
        setPreferredAuthorSeatId((prev) => (prev === fromSeatId ? newId : prev));
      }
      setMovingSeatId(null);
      if (generatedAdminPin) {
        pushToast(
          `Moved ${sourceSeat.occupant.fullName} to Seat #${String(
            targetSeat.seatNumber
          ).padStart(2, '0')} (New Edit PIN: ${generatedAdminPin})`
        );
      } else {
        pushToast(
          `Moved ${sourceSeat.occupant.fullName} to Seat #${String(
            targetSeat.seatNumber
          ).padStart(2, '0')}`
        );
      }
    } catch {
      setMovingSeatId(null);
      pushToast('Could not move seat. Check that the target seat is vacant.', 'warning');
    }
  };

  const handleSubmitSeatPin = async (pin4Digits: string): Promise<string | null> => {
    if (!pinPromptState || !activeGroupId) return null;
    const { mode, seat } = pinPromptState;

    if (mode === 'unlock') {
      try {
        const result = await verifySeatPin(activeGroupId, seat.id, pin4Digits);
        if (!result.valid || !result.pinHash) {
          return 'Incorrect 4-digit Edit PIN. Try again or ask your Group Admin to reset it.';
        }
        setSavedPinMap((prev) => ({ ...prev, [seat.id]: result.pinHash! }));
        setPreferredAuthorSeatId(seat.id);
        setPinPromptState(null);
        pushToast(`Unlocked Seat #${String(seat.seatNumber).padStart(2, '0')} on this device!`);
        return null;
      } catch {
        return 'Could not verify PIN right now. Please try again.';
      }
    }

    // Admin PIN Reset
    try {
      await adminResetSeatPin(activeGroupId, seat.id, pin4Digits);
      setPinPromptState(null);
      pushToast(
        `Updated Edit PIN for Seat #${String(seat.seatNumber).padStart(2, '0')} to ${pin4Digits}`
      );
      return null;
    } catch {
      return 'Could not reset PIN. Make sure you are signed in as the Group Admin.';
    }
  };

  const handleVerifyAuthorSeat = async (
    seatId: string,
    pin4Digits: string
  ): Promise<string | null> => {
    if (!activeGroupId) return 'No classroom active.';
    try {
      const result = await verifySeatPin(activeGroupId, seatId, pin4Digits);
      if (!result.valid || !result.pinHash) {
        return 'Incorrect 4-digit Edit PIN. Try again or ask your Group Admin to reset it.';
      }
      setSavedPinMap((prev) => ({ ...prev, [seatId]: result.pinHash! }));
      setPreferredAuthorSeatId(seatId);
      const matched = cloudSeats.find((s) => s.id === seatId);
      pushToast(
        matched
          ? `Verified as ${matched.profile.fullName}!`
          : 'Seat verified — you can now post notes!'
      );
      return null;
    } catch {
      return 'Could not verify PIN right now. Please try again.';
    }
  };

  const handleAddGraffiti = async (seatId: string, message: string) => {
    if (!activeGroupId) return;
    if (!verifiedAuthor) {
      throw new Error('Verify your seat with your 4-digit PIN before posting.');
    }
    try {
      await addCloudGraffiti({
        groupId: activeGroupId,
        seatId,
        message,
        authorName: verifiedAuthor.displayName,
        authorSeatId: verifiedAuthor.seatId,
        pinHash: verifiedAuthor.pinHash,
        isAdmin: verifiedAuthor.isAdmin,
      });
      pushToast('Memory note added to desk wall!');
    } catch (err) {
      if (verifiedAuthor.seatId) {
        removeSeatPinHash(activeGroupId, verifiedAuthor.seatId);
        setSavedPinMap((prev) => {
          const next = { ...prev };
          delete next[verifiedAuthor.seatId!];
          return next;
        });
        setPreferredAuthorSeatId((prev) => (prev === verifiedAuthor.seatId ? null : prev));
        throw new Error('Your seat PIN could not be verified. Please re-enter your 4-digit PIN.');
      }
      throw err;
    }
  };

  const handleDeleteGraffiti = async (seatId: string, noteId: string) => {
    if (!activeGroupId || !canModifySeat(seatId)) return;
    try {
      await deleteCloudGraffiti({
        groupId: activeGroupId,
        seatId,
        noteId,
        pinHash: savedPinMap[seatId] ?? null,
        isAdmin: isAdminMode,
      });
      pushToast('Note removed from desk wall', 'info');
    } catch {
      pushToast('Could not remove note. Please verify your seat PIN.', 'warning');
    }
  };

  const handleSaveChalkboard = async (config: ChalkboardConfig) => {
    if (!activeGroupId) return;
    try {
      await updateCloudChalkboard(activeGroupId, primaryRoomId, config);
      setShowChalkboardModal(false);
      pushToast('Chalkboard updated!');
    } catch (error) {
      const msg = getFriendlyFirestoreMessage(
        error,
        'Could not update chalkboard. Please try again.'
      );
      pushToast(msg, 'warning');
      throw new Error(msg);
    }
  };

  const handleSaveTeacher = async (
    teacherInput: Omit<TeacherProfile, 'id' | 'appreciationNotes'>,
    existingId?: string
  ) => {
    if (!activeGroupId) return;
    try {
      await saveCloudTeacher({
        groupId: activeGroupId,
        grade: primaryRoomId,
        teacherInput,
        existingId,
      });
      setEditingTeacher(undefined);
      pushToast(existingId ? 'Teacher profile updated!' : 'Subject teacher added to podium!');
    } catch (error) {
      const msg = getFriendlyFirestoreMessage(
        error,
        'Could not save teacher profile. Please try again.'
      );
      pushToast(msg, 'warning');
      throw new Error(msg);
    }
  };

  const handleDeleteTeacher = async (teacherId: string) => {
    if (!activeGroupId) return;
    try {
      await deleteCloudTeacher(activeGroupId, teacherId);
      pushToast('Teacher removed from podium', 'info');
    } catch (error) {
      pushToast(
        getFriendlyFirestoreMessage(error, 'Could not remove teacher right now.'),
        'warning'
      );
    }
  };

  const handleAddTeacherAppreciation = async (teacherId: string, note: string) => {
    if (!activeGroupId) return;
    if (!verifiedAuthor) {
      throw new Error('Verify your seat with your 4-digit PIN before posting.');
    }
    try {
      await addCloudTeacherNote({
        groupId: activeGroupId,
        teacherId,
        note,
        authorName: verifiedAuthor.displayName,
        authorSeatId: verifiedAuthor.seatId,
        pinHash: verifiedAuthor.pinHash,
        isAdmin: verifiedAuthor.isAdmin,
      });
      pushToast('Appreciation note posted!');
    } catch (err) {
      if (verifiedAuthor.seatId) {
        removeSeatPinHash(activeGroupId, verifiedAuthor.seatId);
        setSavedPinMap((prev) => {
          const next = { ...prev };
          delete next[verifiedAuthor.seatId!];
          return next;
        });
        setPreferredAuthorSeatId((prev) => (prev === verifiedAuthor.seatId ? null : prev));
        throw new Error('Your seat PIN could not be verified. Please re-enter your 4-digit PIN.');
      }
      throw new Error(
        getFriendlyFirestoreMessage(err, 'Could not post appreciation note right now.')
      );
    }
  };

  const handleDeleteTeacherAppreciation = async (teacherId: string, noteId: string) => {
    if (!activeGroupId || !isAdminMode) return;
    try {
      await deleteCloudTeacherNote(activeGroupId, teacherId, noteId);
      pushToast('Appreciation note removed', 'info');
    } catch (error) {
      pushToast(
        getFriendlyFirestoreMessage(error, 'Could not remove note right now.'),
        'warning'
      );
    }
  };

  const handleAddDeskRow = async () => {
    if (!activeGroupId || !activeGroup) return;
    const currentCount = activeGroup.grade10SeatCount;
    if (currentCount >= 80) {
      pushToast('Maximum 80 seats (20 benches) reached for this classroom.', 'info');
      return;
    }
    try {
      await updateCloudSeatCount(activeGroupId, primaryRoomId, currentCount + 4);
      pushToast('Added 4 new seats (1 bench row)');
    } catch (error) {
      pushToast(
        getFriendlyFirestoreMessage(error, 'Could not add bench row right now.'),
        'warning'
      );
    }
  };

  const handleRemoveDeskRow = async () => {
    if (!activeGroupId || !activeGroup) return;
    const currentCount = activeGroup.grade10SeatCount;
    if (currentCount <= 8) return;
    try {
      await updateCloudSeatCount(activeGroupId, primaryRoomId, currentCount - 4);
      pushToast('Removed last bench row', 'info');
    } catch (error) {
      pushToast(
        getFriendlyFirestoreMessage(error, 'Could not remove bench row right now.'),
        'warning'
      );
    }
  };

  const handleRegenerateInviteCode = async () => {
    if (!activeGroup || !adminUser) return;
    try {
      const newCode = await regenerateInviteCode({
        groupId: activeGroup.id,
        oldCode: activeGroup.inviteCode,
        schoolName: activeGroup.schoolName,
        classroomName: activeGroup.classroomName,
        batchYear: activeGroup.batchYear,
        adminUid: adminUser.uid,
      });
      pushToast(`Generated new 5-digit Invite Code: ${newCode}`);
    } catch (error) {
      pushToast(
        getFriendlyFirestoreMessage(error, 'Could not generate a new invite code right now.'),
        'warning'
      );
    }
  };

  const handleToggleLock = async () => {
    if (!activeGroup) return;
    const nextLocked = !activeGroup.isLocked;
    try {
      await toggleGroupLock(activeGroup.id, nextLocked);
      pushToast(nextLocked ? 'Classroom locked' : 'Classroom unlocked', 'info');
    } catch (error) {
      pushToast(
        getFriendlyFirestoreMessage(error, 'Could not update classroom lock status.'),
        'warning'
      );
    }
  };

  const handleChangeClassroomTheme = async (theme: ClassroomThemeId) => {
    const themeLabel = getClassroomTheme(theme).label;
    if (isAdminMode && activeGroupId) {
      setLocalThemeOverride(theme);
      try {
        await updateCloudClassroomTheme(activeGroupId, theme);
        setLocalThemeOverride(null);
        pushToast(`Classroom theme set to ${themeLabel}`);
      } catch (error) {
        setLocalThemeOverride(null);
        pushToast(
          getFriendlyFirestoreMessage(error, 'Could not save classroom theme right now.'),
          'warning'
        );
      }
      return;
    }

    setLocalThemeOverride(theme);
    pushToast(`Previewing ${themeLabel} theme locally`, 'info');
  };

  const handleExportJson = () => {
    const payload = {
      group: activeGroup,
      seats: cloudSeats,
      teachers: cloudTeachers,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `batchverse-directory-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    pushToast('Batch directory exported as JSON');
  };

  // ============================================================================
  // Render Lobby Gate
  // ============================================================================
  if (viewMode === 'lobby') {
    return (
      <>
        <LobbyView
          adminUser={adminUser}
          authReady={authReady}
          adminGroups={adminGroups}
          recentGroups={recentGroups}
          onJoinByCode={handleJoinByCode}
          onOpenGroup={handleOpenGroup}
          onAdminSignIn={handleAdminSignIn}
          onAdminSignOut={handleAdminSignOut}
          onCreateGroup={handleCreateGroup}
          onCopyText={handleCopyText}
        />
        <OfflineIndicator />
        <ToastStack toasts={toasts} onDismiss={dismissToast} />
      </>
    );
  }

  // ============================================================================
  // Render Active Cloud Classroom
  // ============================================================================
  const stageStyle = isPortraitPhone
    ? {
        top: `${(isKeyboardOpen ? 0 : visualOffsetTop) + viewportHeight / 2}px`,
        left: `${(isKeyboardOpen ? 0 : visualOffsetLeft) + viewportWidth / 2}px`,
        width: `${viewportHeight}px`,
        height: `${viewportWidth}px`,
      }
    : undefined;

  const classroom2DBody = (
    <>
      <main className="flex-1">
        {cloudLoading && !activeGroup ? (
          <div className="max-w-3xl mx-auto px-6 py-20 text-center">
            <p className="text-sm font-medium text-stone-600">Loading classroom...</p>
          </div>
        ) : (
          <>
            <ClassroomToolbar
              classroom={currentClassroom}
              activeGroup={activeGroup}
              classroomTheme={effectiveClassroomTheme}
              onChangeClassroomTheme={handleChangeClassroomTheme}
              ambienceMode={ambienceMode}
              onChangeAmbienceMode={handleChangeAmbienceMode}
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
              matchCount={searchMatchCount}
              seatFilter={seatFilter}
              onSeatFilterChange={setSeatFilter}
              isAdminMode={isAdminMode}
              onEditChalkboard={() => setShowChalkboardModal(true)}
              onAddTeacher={() => setEditingTeacher(null)}
              onAddDeskRow={handleAddDeskRow}
              onRemoveDeskRow={handleRemoveDeskRow}
              onExportJson={handleExportJson}
              onOpenInviteModal={() => setShowInviteModal(true)}
            />

            <div className="max-w-[1360px] mx-auto px-2.5 sm:px-6 lg:px-8 pt-2">
              <ChalkboardStage
                chalkboard={currentClassroom.chalkboard}
                teachers={currentClassroom.teachers}
                classroomTheme={effectiveClassroomTheme}
                isAdminMode={isAdminMode}
                onEditChalkboard={() => setShowChalkboardModal(true)}
                onSelectTeacher={(teacher) => setInspectingTeacherId(teacher.id)}
                onAddTeacher={() => setEditingTeacher(null)}
                onEditTeacher={(teacher) => setEditingTeacher(teacher)}
                onDeleteTeacher={handleDeleteTeacher}
              />

              <ClassroomSeatingGrid
                seats={currentClassroom.seats}
                searchQuery={searchQuery}
                seatFilter={seatFilter}
                movingSeatId={movingSeatId}
                isLocked={Boolean(activeGroup?.isLocked)}
                isAdmin={isAdminMode}
                canModifySeat={canModifySeat}
                onCancelMoveMode={() => setMovingSeatId(null)}
                onSelectOccupiedSeat={(seat) => setInspectingSeatId(seat.id)}
                onClaimEmptySeat={(seat) => setClaimingSeatId(seat.id)}
                onMoveSeat={handleMoveSeat}
              />
            </div>
          </>
        )}
      </main>

      <Footer activeGroup={activeGroup} wide />
    </>
  );

  // On portrait phones, ALWAYS render modals upright inside the live visualViewport
  // so native <select> pickers and the vertical mobile keyboard match the modal orientation cleanly.
  const modalLayerStyle =
    isPortraitPhone && hasOpenModal
      ? {
          top: `${visualOffsetTop}px`,
          left: `${visualOffsetLeft}px`,
          width: `${visualWidth}px`,
          height: `${visualHeight}px`,
          transform: 'translate3d(0, 0, 0)',
        }
      : undefined;

  const modalLayerClass = !isPortraitPhone
    ? 'contents'
    : !hasOpenModal
      ? 'hidden'
      : 'fixed z-50 overflow-hidden';

  return (
    <>
      <div
        ref={stageRef}
        style={stageStyle}
        className={
          isPortraitPhone
            ? 'mobile-landscape-stage flex flex-col classroom-floor overflow-hidden'
            : 'min-h-screen flex flex-col classroom-floor'
        }
      >
        {classroomLayout === '3d' && !(cloudLoading && !activeGroup) ? (
          <Suspense
            fallback={
              <div className="fixed inset-0 bg-[#F8F7F4] flex flex-col items-center justify-center gap-3 p-6 text-center">
                <div className="w-9 h-9 rounded-full border-2 border-[#1E3A2F]/20 border-t-[#1E3A2F] animate-spin" />
                <p className="text-sm font-medium text-stone-700">Opening 3D classroom...</p>
                <button
                  type="button"
                  onClick={() => setClassroomLayout('2d')}
                  className="text-xs font-semibold text-[#1E3A2F] hover:underline cursor-pointer"
                >
                  Or open 2D view immediately
                </button>
              </div>
            }
          >
            <Classroom3DView
              classroom={currentClassroom}
              activeGroup={activeGroup}
              classroomTheme={effectiveClassroomTheme}
              onChangeClassroomTheme={handleChangeClassroomTheme}
              ambienceMode={ambienceMode}
              onChangeAmbienceMode={handleChangeAmbienceMode}
              ambienceVolume={ambienceVolume}
              onChangeAmbienceVolume={handleChangeAmbienceVolume}
              isAdminMode={isAdminMode}
              canEnableAdmin={isGroupOwner && !isAdminMode}
              onEnableAdminMode={handleEnableAdminMode}
              isLocked={Boolean(activeGroup?.isLocked)}
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
              matchCount={searchMatchCount}
              movingSeatId={movingSeatId}
              onCancelMoveMode={() => setMovingSeatId(null)}
              canModifySeat={canModifySeat}
              onSelectOccupiedSeat={(seatId) => setInspectingSeatId(seatId)}
              onClaimEmptySeat={(seatId) => setClaimingSeatId(seatId)}
              onMoveSeat={handleMoveSeat}
              onSelectTeacher={(teacherId) => setInspectingTeacherId(teacherId)}
              onEditChalkboard={() => setShowChalkboardModal(true)}
              onAddTeacher={() => setEditingTeacher(null)}
              onAddDeskRow={handleAddDeskRow}
              onOpenInviteModal={() => setShowInviteModal(true)}
              onSwitchTo2D={() => setClassroomLayout('2d')}
              onReturnToLobby={handleReturnToLobby}
              isRotatedLandscape={isPortraitPhone}
              isCompactLandscape={isCompactLandscape}
              canLockLandscape={canFullscreen}
              isFullscreenLandscape={isFullscreen}
              onToggleFullscreenLandscape={toggleFullscreenLandscape}
            />
          </Suspense>
        ) : (
          <>
            <Header
              classroom={currentClassroom}
              activeGroup={activeGroup}
              adminUser={adminUser}
              isAdminMode={isAdminMode}
              onAdminSignIn={handleEnableAdminMode}
              onOpenInviteModal={() => setShowInviteModal(true)}
              onSwitchTo3D={() => setClassroomLayout('3d')}
              onReturnToLobby={handleReturnToLobby}
              showFullscreenLandscapeButton={canFullscreen}
              isFullscreenLandscape={isFullscreen}
              onToggleFullscreenLandscape={toggleFullscreenLandscape}
            />

            {isPortraitPhone ? (
              <div className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden overscroll-y-contain">
                <div className="min-h-full flex flex-col">{classroom2DBody}</div>
              </div>
            ) : (
              classroom2DBody
            )}
          </>
        )}
      </div>

      {/* Dedicated Modal Layer: renders upright on portrait phones to match native pickers & vertical keyboard */}
      <div
        ref={modalLayerRef}
        style={modalLayerStyle}
        className={modalLayerClass}
        onFocusCapture={handleModalFocusCapture}
      >
        {claimingSeat && (
          <ClaimSeatModal
            seat={claimingSeat.seat}
            gradeLabel={classroomShortLabel}
            zoneLabel={claimingSeat.zoneLabel}
            onClose={() => setClaimingSeatId(null)}
            onSave={handleSaveSeat}
          />
        )}

        {inspectingSeat && inspectingSeat.seat.occupant && (
          <StudentIdModal
            seat={inspectingSeat.seat}
            graffitiNotes={cloudSeatGraffiti}
            gradeShortLabel={classroomShortLabel}
            zoneLabel={inspectingSeat.zoneLabel}
            canModifySeat={canModifySeat(inspectingSeat.seat.id)}
            isAdmin={isAdminMode}
            canEnableAdmin={isGroupOwner && !isAdminMode}
            onEnableAdminMode={handleEnableAdminMode}
            verifiedAuthor={verifiedAuthor}
            claimedSeatOptions={claimedSeatOptions}
            onVerifyAuthorSeat={handleVerifyAuthorSeat}
            onClose={() => setInspectingSeatId(null)}
            onEditSeat={(seat) => {
              if (!canModifySeat(seat.id)) return;
              setInspectingSeatId(null);
              setClaimingSeatId(seat.id);
            }}
            onStartMoveSeat={(seatId) => {
              if (!canModifySeat(seatId)) return;
              setInspectingSeatId(null);
              setMovingSeatId(seatId);
            }}
            onVacateSeat={handleVacateSeat}
            onRequestUnlockPin={(seat) => {
              setPinPromptState({ mode: 'unlock', seat });
            }}
            onAdminResetPin={(seat) => {
              setPinPromptState({ mode: 'admin-reset', seat });
            }}
            onAddGraffiti={handleAddGraffiti}
            onDeleteGraffiti={handleDeleteGraffiti}
            onCopySuccess={(msg) => pushToast(msg)}
          />
        )}

        {pinPromptState && pinPromptState.seat.occupant && (
          <SeatPinModal
            mode={pinPromptState.mode}
            studentName={pinPromptState.seat.occupant.fullName}
            seatNumber={pinPromptState.seat.seatNumber}
            onClose={() => setPinPromptState(null)}
            onSubmitPin={handleSubmitSeatPin}
          />
        )}

        {showInviteModal && activeGroup && (
          <InviteCodeModal
            group={activeGroup}
            isAdmin={isAdminMode}
            onClose={() => setShowInviteModal(false)}
            onCopyText={handleCopyText}
            onRegenerateCode={handleRegenerateInviteCode}
            onToggleLock={handleToggleLock}
          />
        )}

        {inspectingTeacher && (
          <TeacherTributeModal
            teacher={inspectingTeacher}
            isAdminMode={isAdminMode}
            canEnableAdmin={isGroupOwner && !isAdminMode}
            onEnableAdminMode={handleEnableAdminMode}
            verifiedAuthor={verifiedAuthor}
            claimedSeatOptions={claimedSeatOptions}
            onVerifyAuthorSeat={handleVerifyAuthorSeat}
            onClose={() => setInspectingTeacherId(null)}
            onAddAppreciation={handleAddTeacherAppreciation}
            onDeleteAppreciation={handleDeleteTeacherAppreciation}
            onEditTeacher={(teacher) => setEditingTeacher(teacher)}
            onDeleteTeacher={handleDeleteTeacher}
          />
        )}

        {showChalkboardModal && (
          <EditChalkboardModal
            gradeLabel={currentClassroom.label}
            chalkboard={currentClassroom.chalkboard}
            onClose={() => setShowChalkboardModal(false)}
            onSave={handleSaveChalkboard}
          />
        )}

        {editingTeacher !== undefined && (
          <TeacherFormModal
            gradeLabel={currentClassroom.label}
            teacher={editingTeacher}
            onClose={() => setEditingTeacher(undefined)}
            onSave={handleSaveTeacher}
          />
        )}

      </div>

      <OfflineIndicator />
      <ToastStack toasts={toasts} onDismiss={dismissToast} />
    </>
  );
}
