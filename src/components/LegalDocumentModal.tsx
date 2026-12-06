import { FileText, Shield, X } from 'lucide-react';
import { useEffect } from 'react';

export type LegalDocType = 'privacy' | 'terms';

interface LegalDocumentModalProps {
  docType: LegalDocType;
  onChangeDocType: (next: LegalDocType) => void;
  onClose: () => void;
}

export function LegalDocumentModal({
  docType,
  onChangeDocType,
  onClose,
}: LegalDocumentModalProps) {
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  const isPrivacy = docType === 'privacy';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="legal-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-stone-950/65"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-2xl shadow-2xl border border-stone-200 w-full max-w-2xl max-h-[88vh] flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="shrink-0 bg-[#1E3A2F] text-amber-50 px-5 py-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center shrink-0">
              {isPrivacy ? (
                <Shield className="w-4 h-4 text-amber-200" />
              ) : (
                <FileText className="w-4 h-4 text-amber-200" />
              )}
            </div>
            <div className="min-w-0">
              <h2
                id="legal-modal-title"
                className="text-base sm:text-lg font-semibold text-white leading-tight"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                {isPrivacy ? 'Privacy Policy' : 'Terms of Service'}
              </h2>
              <p className="text-[11px] text-emerald-200/85">BatchVerse · Effective 2026</p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close legal document"
            className="w-8 h-8 rounded-lg bg-white/10 hover:bg-white/20 text-amber-50 flex items-center justify-center transition-colors cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Document Switcher */}
        <div className="shrink-0 px-5 py-2.5 bg-stone-50 border-b border-stone-200 flex items-center gap-2">
          <button
            type="button"
            onClick={() => onChangeDocType('privacy')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
              isPrivacy
                ? 'bg-[#1E3A2F] text-amber-50'
                : 'text-stone-600 hover:bg-stone-200/70 hover:text-stone-900'
            }`}
          >
            Privacy Policy
          </button>
          <button
            type="button"
            onClick={() => onChangeDocType('terms')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
              !isPrivacy
                ? 'bg-[#1E3A2F] text-amber-50'
                : 'text-stone-600 hover:bg-stone-200/70 hover:text-stone-900'
            }`}
          >
            Terms of Service
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto px-5 sm:px-6 py-5 space-y-5 text-sm text-stone-700 leading-relaxed">
          {isPrivacy ? (
            <>
              <section className="space-y-1.5">
                <h3 className="text-sm font-semibold text-stone-950">1. Overview</h3>
                <p>
                  BatchVerse provides private 3D and 2D virtual classrooms for schools, colleges,
                  and alumni batches. We collect only the information you choose to share to display
                  your classroom group, desk profile, and teacher tributes.
                </p>
              </section>

              <section className="space-y-1.5">
                <h3 className="text-sm font-semibold text-stone-950">2. Information We Collect</h3>
                <ul className="list-disc pl-5 space-y-1 text-stone-600">
                  <li>
                    <strong className="text-stone-800">Classroom Admins:</strong> When creating a
                    classroom group via Google Sign-In, we receive your basic Google account
                    identifier (UID), display name, and verified email address to authorize admin
                    controls.
                  </li>
                  <li>
                    <strong className="text-stone-800">Students &amp; Classmates:</strong> Joining a
                    classroom does not require an account. When claiming a seat, we store the
                    profile details you enter (name, optional nickname, city, country, profession,
                    optional photo/avatar, desk item, quote, and any optional contact or social
                    links) along with a one-way SHA-256 hash of your 4-digit Edit PIN.
                  </li>
                  <li>
                    <strong className="text-stone-800">Notes &amp; Tributes:</strong> Desk memory
                    wall notes and teacher appreciation notes are stored within the relevant
                    classroom group.
                  </li>
                </ul>
              </section>

              <section className="space-y-1.5">
                <h3 className="text-sm font-semibold text-stone-950">
                  3. Visibility &amp; Access Controls
                </h3>
                <p>
                  Classrooms are accessed using a 5-digit invite code shared by your group admin.
                  Anyone with your classroom’s invite code or link can view the seats, teacher
                  tributes, and notes inside that classroom. Please only add contact details (such
                  as phone number, email, or social links) that you are comfortable sharing with
                  your classmates.
                </p>
              </section>

              <section className="space-y-1.5">
                <h3 className="text-sm font-semibold text-stone-950">
                  4. Local Browser Storage &amp; Offline Support
                </h3>
                <p>
                  BatchVerse stores your recently visited classroom codes and temporary seat-edit
                  PIN verification hashes in browser storage so you can return quickly and edit your
                  own desk. As a Progressive Web App (PWA), essential interface assets may be cached
                  on your device for faster loading.
                </p>
              </section>

              <section className="space-y-1.5">
                <h3 className="text-sm font-semibold text-stone-950">
                  5. Editing &amp; Deleting Your Data
                </h3>
                <p>
                  You can edit or vacate your desk at any time using your 4-digit Edit PIN. Group
                  admins can also update or remove seats, teacher profiles, and classroom notes at
                  any time.
                </p>
              </section>
            </>
          ) : (
            <>
              <section className="space-y-1.5">
                <h3 className="text-sm font-semibold text-stone-950">1. Acceptance of Terms</h3>
                <p>
                  By accessing or using BatchVerse, you agree to these Terms of Service. If you
                  create or participate in a virtual classroom on behalf of a class or alumni group,
                  you agree to use the service respectfully and lawfully.
                </p>
              </section>

              <section className="space-y-1.5">
                <h3 className="text-sm font-semibold text-stone-950">
                  2. Classroom Admins &amp; Invite Codes
                </h3>
                <p>
                  Classroom creators sign in with Google and act as administrators for their groups.
                  Admins are responsible for sharing 5-digit invite codes appropriately, managing
                  classroom lock settings, curating teacher tributes, and moderating content inside
                  their classrooms.
                </p>
              </section>

              <section className="space-y-1.5">
                <h3 className="text-sm font-semibold text-stone-950">
                  3. Acceptable Use &amp; Content Standards
                </h3>
                <ul className="list-disc pl-5 space-y-1 text-stone-600">
                  <li>
                    Only claim your own seat and do not impersonate classmates, teachers, or school
                    staff.
                  </li>
                  <li>
                    Do not post harassment, hate speech, spam, malicious links, or private personal
                    information belonging to others without their permission.
                  </li>
                  <li>
                    Only upload photos or content you have the right to share.
                  </li>
                </ul>
              </section>

              <section className="space-y-1.5">
                <h3 className="text-sm font-semibold text-stone-950">
                  4. Content Ownership &amp; Moderation
                </h3>
                <p>
                  You retain ownership of the text and images you submit to BatchVerse, and grant
                  BatchVerse permission to store and display that content within your classroom
                  group. Classroom admins may edit, vacate, or remove seats and notes to keep their
                  virtual classroom welcoming and accurate.
                </p>
              </section>

              <section className="space-y-1.5">
                <h3 className="text-sm font-semibold text-stone-950">5. Service Availability</h3>
                <p>
                  BatchVerse is provided on an “as is” and “as available” basis. Admins can export a
                  JSON backup of their classroom directory at any time from the 2D Admin Controls
                  toolbar.
                </p>
              </section>
            </>
          )}
        </div>

        {/* Footer */}
        <div className="shrink-0 px-5 py-3 bg-stone-50 border-t border-stone-200 flex items-center justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs font-semibold bg-[#1E3A2F] hover:bg-[#162C23] text-amber-50 rounded-lg transition-colors cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
