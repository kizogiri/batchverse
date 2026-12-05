import { Download, PlusSquare, Share, X } from 'lucide-react';
import { useState } from 'react';
import { usePWAInstall } from '@/src/hooks/usePWAInstall';

interface PWAInstallButtonProps {
  compact?: boolean;
}

export function PWAInstallButton({ compact = false }: PWAInstallButtonProps) {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={() => void install()}
        title="Install BatchVerse app on your device"
        aria-label="Install BatchVerse app"
        className={`inline-flex items-center justify-center gap-1.5 font-semibold bg-[#1E3A2F] hover:bg-[#162C23] text-amber-50 rounded-lg shadow-xs transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
          compact
            ? 'w-8 h-8 @3xl:w-auto @3xl:px-2.5 @3xl:py-1.5 text-xs'
            : 'px-2.5 sm:px-3.5 py-1.5 sm:py-2 text-xs'
        }`}
      >
        <Download className="w-3.5 h-3.5 text-amber-200 shrink-0" />
        {compact ? (
          <span className="hidden @3xl:inline">Install</span>
        ) : (
          <span>
            Install<span className="hidden sm:inline"> App</span>
          </span>
        )}
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          title="Add BatchVerse to your Home Screen"
          aria-label="Install BatchVerse app"
          className={`inline-flex items-center justify-center gap-1.5 font-semibold bg-[#1E3A2F] hover:bg-[#162C23] text-amber-50 rounded-lg shadow-xs transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
            compact
              ? 'w-8 h-8 @3xl:w-auto @3xl:px-2.5 @3xl:py-1.5 text-xs'
              : 'px-2.5 sm:px-3.5 py-1.5 sm:py-2 text-xs'
          }`}
        >
          <Download className="w-3.5 h-3.5 text-amber-200 shrink-0" />
          {compact ? (
            <span className="hidden @3xl:inline">Install</span>
          ) : (
            <span>
              Install<span className="hidden sm:inline"> App</span>
            </span>
          )}
        </button>

        {showIOSGuide && (
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="ios-install-title"
            className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/60 p-4"
            onClick={() => setShowIOSGuide(false)}
          >
            <div
              className="w-full max-w-sm rounded-2xl bg-white border border-stone-200 p-5 shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <img
                    src="/pwa-192x192.png"
                    alt="BatchVerse app icon"
                    referrerPolicy="no-referrer"
                    className="w-11 h-11 rounded-xl border border-stone-200 shadow-xs shrink-0"
                  />
                  <div>
                    <h3
                      id="ios-install-title"
                      className="text-base font-semibold text-stone-900 leading-tight"
                      style={{ fontFamily: 'var(--font-display)' }}
                    >
                      Install BatchVerse
                    </h3>
                    <p className="text-xs text-stone-500 mt-0.5">iPhone &amp; iPad Safari</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setShowIOSGuide(false)}
                  aria-label="Close install instructions"
                  className="w-7 h-7 rounded-lg bg-stone-100 hover:bg-stone-200 text-stone-600 flex items-center justify-center cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <ol className="mt-4 space-y-2.5 text-xs text-stone-700 leading-relaxed">
                <li className="flex items-start gap-2.5">
                  <span className="w-5 h-5 rounded-md bg-stone-100 text-stone-800 font-mono font-semibold flex items-center justify-center shrink-0">
                    1
                  </span>
                  <span className="pt-0.5">
                    Tap the <Share className="inline w-3.5 h-3.5 mx-0.5 text-[#1E3A2F]" />
                    <strong>Share</strong> button in Safari&apos;s toolbar.
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="w-5 h-5 rounded-md bg-stone-100 text-stone-800 font-mono font-semibold flex items-center justify-center shrink-0">
                    2
                  </span>
                  <span className="pt-0.5">
                    Scroll down and tap{' '}
                    <PlusSquare className="inline w-3.5 h-3.5 mx-0.5 text-[#1E3A2F]" />
                    <strong>Add to Home Screen</strong>, then tap <strong>Add</strong>.
                  </span>
                </li>
              </ol>

              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="mt-5 w-full rounded-xl bg-[#1E3A2F] hover:bg-[#162C23] py-2 text-xs font-semibold text-amber-50 transition-colors cursor-pointer"
              >
                Got it
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
}
