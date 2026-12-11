import { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { POLICIES } from '../game/policies.js';
import { SdgChip, EffectList, formatMoney } from '../components/Bits.jsx';
import { YEARS_PER_TURN } from '../game/constants.js';
import { useLang } from '../i18n/LanguageContext.jsx';
import './Content.css';

const CATEGORIES = ['All', ...new Set(POLICIES.map((p) => p.category))];

export default function Learn() {
  const { t } = useLang();
  const { hash } = useLocation();
  const [category, setCategory] = useState('All');
  // Ids of the policies that are open. A link like /learn#solar starts with that one open.
  const [openIds, setOpenIds] = useState(() => (hash ? [hash.slice(1)] : []));
  const shown = POLICIES.filter((p) => category === 'All' || p.category === category);

  // The same, when the #id in the address changes while this page is already showing.
  useEffect(() => {
    const id = hash.slice(1);
    if (id) setOpenIds((ids) => (ids.includes(id) ? ids : [...ids, id]));
  }, [hash]);

  const toggle = (id) => setOpenIds((ids) => (ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id]));

  return (
    <div className="content-page">
      <header className="container page-header">
        <span className="kicker">{t('Policy encyclopedia')}</span>
        <h1>{t('The real choices behind the game')}</h1>
        <p>
          {t(
            'Every policy card in Island 2050 is based on a real decision that Taiwan and other countries face. Here’s what each one is, what it looks like in the real world, and why it isn’t an easy yes.',
          )}
        </p>
        <div className="filter-row" role="tablist" aria-label={t('Filter by category')}>
          {CATEGORIES.map((c) => (
            <button key={c} role="tab" aria-selected={c === category} className={c === category ? 'active' : ''} onClick={() => setCategory(c)}>
              {t(c)}
            </button>
          ))}
        </div>
      </header>

      <div className="container learn-list">
        {shown.map((p) => (
          <PolicyEntry key={p.id} policy={p} open={openIds.includes(p.id)} onToggle={() => toggle(p.id)} />
        ))}

        <div className="content-cta">
          <Link to="/play/setup" className="btn btn-primary btn-lg">
            {t('Try them in the game →')}
          </Link>
        </div>
      </div>
    </div>
  );
}

/** One policy: a single line that opens and closes when you click it. */
function PolicyEntry({ policy: p, open, onToggle }) {
  const { t } = useLang();
  // What the player gets once: the effects of enacting it + the effects of finishing it.
  const oneTime = { ...p.instant };
  for (const [k, v] of Object.entries(p.onComplete)) oneTime[k] = (oneTime[k] ?? 0) + v;

  return (
    <article className={`learn-card ${open ? 'is-open' : ''}`} id={p.id}>
      <h2>
        <button className="learn-head" onClick={onToggle} aria-expanded={open} aria-controls={`${p.id}-details`}>
          <span className="learn-icon">{p.icon}</span>
          <span className="learn-name">{t(p.name)}</span>
          <span className="learn-sdgs">
            {p.sdgs.map((id) => (
              <SdgChip key={id} id={id} />
            ))}
          </span>
          <span className="learn-arrow" aria-hidden="true">
            ▾
          </span>
        </button>
      </h2>
      <div id={`${p.id}-details`}>
        {/* initial={false}: a policy that is open from the start doesn't play the opening animation */}
        <AnimatePresence initial={false}>
          {open && (
            <motion.div
              className="learn-details"
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.22 }}
            >
              <div className="learn-inner">
                <p className="learn-summary">{t(p.learn.summary)}</p>
                <div className="learn-cols">
                  <div className="learn-box learn-real">
                    <h3>🌏 {t('In the real world')}</h3>
                    <p>{t(p.learn.realWorld)}</p>
                  </div>
                  <div className="learn-box learn-trade">
                    <h3>⚖️ {t('The tradeoff')}</h3>
                    <p>{t(p.learn.tradeoff)}</p>
                  </div>
                  <div className="learn-box learn-game">
                    <h3>🎮 {t('In the game')}</h3>
                    <p className="muted small">
                      {p.cost === 0 ? t('Free') : formatMoney(p.cost)} ·{' '}
                      {p.upkeep < 0
                        ? t('earns {money}/term', { money: formatMoney(-p.upkeep) })
                        : t('upkeep {money}/term', { money: formatMoney(p.upkeep) })}
                      {p.buildTime > 0 && ` · ${t('{n} years to build', { n: p.buildTime * YEARS_PER_TURN })}`}
                    </p>
                    <EffectList effects={oneTime} />
                    <EffectList effects={p.perTurn} suffix={t('/term')} />
                    {p.requires && (
                      <p className="small muted">
                        {t('Requires:')} {t(p.requires.reason)}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </article>
  );
}
