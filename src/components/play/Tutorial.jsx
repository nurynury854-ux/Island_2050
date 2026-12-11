// ─────────────────────────────────────────────────────────────
//  First-game tutorial: dims the screen, puts a "spotlight" on one
//  part of the game at a time, and explains it in a small card.
//
//  Each step points at an element marked with data-tour="..."
//  (see Hud.jsx, SidePanel.jsx and Play.jsx).
// ─────────────────────────────────────────────────────────────

import { useCallback, useEffect, useLayoutEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { MAX_POLICIES_PER_TURN, VOTE_OUT_THRESHOLD } from '../../game/constants.js';
import { useLang } from '../../i18n/LanguageContext.jsx';

// Kept to four short steps: just enough to play the first term.
const STEPS = [
  {
    target: 'hud',
    title: 'Money & trust',
    text: 'Policies cost money. Keep your approval above {vote}%, or you’ll lose the next election.',
  },
  {
    target: 'sdgs',
    title: 'Your score',
    text: 'These six goals decide how your island is judged in 2050.',
  },
  {
    target: 'policy-card',
    title: 'Pick a policy',
    text: 'Click a card to choose it. Green effects help, red ones hurt. You can pick up to {max} per term.',
  },
  {
    target: 'endbar',
    title: 'End the term',
    text: 'Then something happens in the world, and you’ll see how people react. Good luck, Leader!',
  },
];

const PAD = 8; // space around the spotlight

// Numbers that are filled into the step texts above.
const VARS = { vote: VOTE_OUT_THRESHOLD, max: MAX_POLICIES_PER_TURN };

export default function Tutorial({ onClose }) {
  const { t } = useLang();
  const [step, setStep] = useState(0);
  const [rect, setRect] = useState(null);
  const current = STEPS[step];
  const last = step === STEPS.length - 1;

  const next = useCallback(() => (last ? onClose() : setStep((s) => s + 1)), [last, onClose]);

  // Find the highlighted element, scroll to it, and keep its position updated.
  useLayoutEffect(() => {
    const el = document.querySelector(`[data-tour="${current.target}"]`);
    if (!el) return;
    el.scrollIntoView({ block: 'center', behavior: 'smooth' });
    const update = () => setRect(el.getBoundingClientRect());
    update();
    window.addEventListener('scroll', update, true);
    window.addEventListener('resize', update);
    const timer = setInterval(update, 200); // catches the smooth scroll as it moves
    return () => {
      window.removeEventListener('scroll', update, true);
      window.removeEventListener('resize', update);
      clearInterval(timer);
    };
  }, [current.target]);

  // Keyboard: → = next, ← = back, Esc = close (Enter presses the focused Next button)
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
      else if (e.key === 'ArrowRight') next();
      else if (e.key === 'ArrowLeft') setStep((s) => Math.max(0, s - 1));
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [next, onClose]);

  // Put the card below the spotlight if there's room, else above, else at the bottom of the screen.
  let cardStyle = { left: '50%', bottom: 24, transform: 'translateX(-50%)' };
  if (rect) {
    const vh = window.innerHeight;
    const left = Math.min(Math.max(16, rect.left + rect.width / 2 - 180), window.innerWidth - 376);
    if (vh - rect.bottom > 220) cardStyle = { left, top: rect.bottom + PAD + 12 };
    else if (rect.top > 260) cardStyle = { left, top: rect.top - PAD - 12, transform: 'translateY(-100%)' };
  }

  return (
    <div className="tour" role="dialog" aria-modal="true" aria-label={t('How to play')}>
      <div className="tour-blocker" onClick={(e) => e.stopPropagation()} />
      {rect && (
        <div
          className="tour-spotlight"
          style={{
            top: rect.top - PAD,
            left: rect.left - PAD,
            width: rect.width + PAD * 2,
            height: rect.height + PAD * 2,
          }}
        />
      )}
      <motion.div key={step} className="tour-card" style={cardStyle} initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
        <div className="tour-progress">
          {t('How to play')} · {step + 1}/{STEPS.length}
        </div>
        <h3>{t(current.title)}</h3>
        <p>{t(current.text, VARS)}</p>
        <div className="tour-actions">
          <button className="btn btn-ghost btn-sm" onClick={onClose}>
            {t('Skip tutorial')}
          </button>
          <div className="tour-nav">
            {step > 0 && (
              <button className="btn btn-ghost btn-sm" onClick={() => setStep((s) => s - 1)}>
                {t('Back')}
              </button>
            )}
            <button className="btn btn-primary btn-sm" onClick={next} autoFocus>
              {t(last ? 'Let’s go!' : 'Next →')}
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
