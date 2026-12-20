import React, { useState } from 'react';
import { Download, Share, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall.ts';

interface PWAInstallButtonProps {
  compact?: boolean;
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({ compact = false }) => {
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
        className={`inline-flex items-center justify-center gap-2 rounded-xl bg-[#D98218] text-white font-medium transition-colors hover:bg-[#BE6F12] active:scale-[0.98] whitespace-nowrap shrink-0 ${
          compact ? 'px-3.5 py-2 text-xs min-h-[40px]' : 'px-4 py-2.5 text-sm min-h-[44px]'
        }`}
      >
        <Download className="h-4 w-4 shrink-0" />
        <span>Install App</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          className={`inline-flex items-center justify-center gap-2 rounded-xl border border-[#DFD4C0] bg-[#FFFDF9] text-[#2C2620] font-medium transition-colors hover:bg-[#F4ECDC] whitespace-nowrap shrink-0 ${
            compact ? 'px-3.5 py-2 text-xs min-h-[40px]' : 'px-4 py-2.5 text-sm min-h-[44px]'
          }`}
        >
          <Share className="h-4 w-4 shrink-0 text-[#D98218]" />
          <span>Add to Home Screen</span>
        </button>

        {showIOSGuide && (
          <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#2C2620]/45 backdrop-blur-sm p-4">
            <div className="w-full max-w-sm rounded-3xl bg-[#FFFDF9] border border-[#E8DFCE] p-6 shadow-xl">
              <div className="flex items-start justify-between gap-4">
                <h3 className="font-display text-xl font-semibold text-[#2C2620]">
                  Install Little Light
                </h3>
                <button
                  type="button"
                  onClick={() => setShowIOSGuide(false)}
                  className="min-h-[40px] min-w-[40px] -mt-1 -mr-1 flex items-center justify-center rounded-xl text-[#6E6254] hover:bg-[#F4ECDC]"
                  aria-label="Close installation instructions"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              <p className="mt-3 text-sm leading-relaxed text-[#5C5145]">
                Open Little Light like a native app right from your phone’s home screen:
              </p>
              <ol className="mt-4 space-y-2.5 text-sm text-[#2C2620]">
                <li>1. Tap the <strong>Share</strong> icon in your Safari toolbar.</li>
                <li>2. Scroll down and tap <strong>Add to Home Screen</strong>.</li>
                <li>3. Tap <strong>Add</strong> in the top corner.</li>
              </ol>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="mt-6 w-full min-h-[48px] rounded-2xl bg-[#2C2620] text-[#FAF6EE] text-sm font-semibold hover:bg-[#3F362D] transition-colors"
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
};
