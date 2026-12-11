// The speaker button that turns sound on and off (remembered in the browser).
import { useSyncExternalStore } from 'react';
import { isSoundOn, setSoundOn, subscribeSound } from '../audio/sound.js';
import { useLang } from '../i18n/LanguageContext.jsx';

/** React hook: true when sound is on. Re-draws when it changes anywhere. */
export function useSoundOn() {
  return useSyncExternalStore(subscribeSound, isSoundOn);
}

export default function SoundToggle({ className = '' }) {
  const { t } = useLang();
  const on = useSoundOn();
  const label = t(on ? 'Turn music & sound off' : 'Turn music & sound on');
  return (
    <button type="button" className={`sound-toggle ${className}`} onClick={() => setSoundOn(!on)} aria-label={label} title={label}>
      <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M4 9v6h4l5 4V5L8 9H4z" fill="currentColor" />
        {on ? (
          <>
            <path d="M16.5 8.5a5 5 0 0 1 0 7" />
            <path d="M19 6a8.5 8.5 0 0 1 0 12" />
          </>
        ) : (
          <path d="M17 9l5 6M22 9l-5 6" />
        )}
      </svg>
    </button>
  );
}
