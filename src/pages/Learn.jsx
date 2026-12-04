import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { POLICIES } from '../game/policies.js';
import { SdgChip, EffectList, formatMoney } from '../components/Bits.jsx';
import { YEARS_PER_TURN } from '../game/constants.js';
import { useLang } from '../i18n/LanguageContext.jsx';
import './Content.css';

const CATEGORIES = ['All', ...new Set(POLICIES.map((p) => p.category))];

export default function Learn() {
  const { t } = useLang();
  const [category, setCategory] = useState('All');
  const shown = POLICIES.filter((p) => category === 'All' || p.category === category);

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
        <AnimatePresence mode="popLayout">
          {shown.map((p) => {
            const oneTime = { ...p.instant };
            for (const [k, v] of Object.entries(p.onComplete)) oneTime[k] = (oneTime[k] ?? 0) + v;
            return (
              <motion.article
                key={p.id}
                layout
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.97 }}
                className="card learn-card"
                id={p.id}
              >
                <div className="learn-head">
                  <span className="learn-icon">{p.icon}</span>
                  <div>
                    <span className="kicker">{t(p.category)}</span>
                    <h2>{t(p.name)}</h2>
                  </div>
                  <div className="learn-sdgs">
                    {p.sdgs.map((id) => (
                      <SdgChip key={id} id={id} long />
                    ))}
                  </div>
                </div>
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
              </motion.article>
            );
          })}
        </AnimatePresence>

        <div className="wip-banner">
          🚧 <b>{t('Work in progress:')}</b> {t('links to an official source for every fact are coming in the final version.')}
        </div>

        <div className="content-cta">
          <Link to="/play/setup" className="btn btn-primary btn-lg">
            {t('Try them in the game →')}
          </Link>
        </div>
      </div>
    </div>
  );
}
