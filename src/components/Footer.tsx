import { GraduationCap } from 'lucide-react';
import { useState } from 'react';
import { LegalDocType, LegalDocumentModal } from '@/src/components/LegalDocumentModal';
import { SchoolGroupDoc } from '@/src/types/classroom';

interface FooterProps {
  activeGroup?: SchoolGroupDoc | null;
  wide?: boolean;
  showLegalLinks?: boolean;
}

export function Footer({ activeGroup, wide = false, showLegalLinks = false }: FooterProps) {
  const year = new Date().getFullYear();
  const [activeLegalDoc, setActiveLegalDoc] = useState<LegalDocType | null>(null);

  return (
    <>
      <footer className="shrink-0 border-t border-stone-200/80 bg-[#F8F7F4] text-stone-600">
        <div
          className={`${
            wide ? 'max-w-[1360px] px-4 sm:px-6 lg:px-8' : 'max-w-6xl px-4 sm:px-6 lg:px-8'
          } mx-auto py-5 flex flex-col sm:flex-row items-center justify-between gap-3`}
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-7 h-7 rounded-md bg-[#1E3A2F] text-amber-50 flex items-center justify-center shrink-0">
              <GraduationCap className="w-4 h-4" />
            </div>
            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs min-w-0">
              <span
                className="font-semibold text-stone-900 tracking-tight"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                BatchVerse
              </span>
              <span aria-hidden="true" className="text-stone-300">
                ·
              </span>
              <span className="text-stone-500 truncate">
                {activeGroup
                  ? `${activeGroup.schoolName}${activeGroup.classroomName ? ` — ${activeGroup.classroomName}` : ''} (${activeGroup.batchYear})`
                  : 'Virtual Classrooms for Every Batch & Class'}
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1 text-xs text-stone-500 shrink-0">
            {showLegalLinks && (
              <>
                <a
                  href="/privacy.html"
                  onClick={(e) => {
                    e.preventDefault();
                    setActiveLegalDoc('privacy');
                  }}
                  className="text-stone-600 hover:text-[#1E3A2F] hover:underline underline-offset-4 transition-colors"
                >
                  Privacy Policy
                </a>
                <span aria-hidden="true" className="text-stone-300">
                  ·
                </span>
                <a
                  href="/terms.html"
                  onClick={(e) => {
                    e.preventDefault();
                    setActiveLegalDoc('terms');
                  }}
                  className="text-stone-600 hover:text-[#1E3A2F] hover:underline underline-offset-4 transition-colors"
                >
                  Terms of Service
                </a>
                <span aria-hidden="true" className="text-stone-300">
                  ·
                </span>
              </>
            )}
            <span>© {year} BatchVerse</span>
            <span aria-hidden="true" className="text-stone-300">
              ·
            </span>
            <span>
              Developed by{' '}
              <span className="font-semibold text-[#1E3A2F] tracking-tight">dadagiri</span>
            </span>
          </div>
        </div>
      </footer>

      {activeLegalDoc && (
        <LegalDocumentModal
          docType={activeLegalDoc}
          onChangeDocType={setActiveLegalDoc}
          onClose={() => setActiveLegalDoc(null)}
        />
      )}
    </>
  );
}
