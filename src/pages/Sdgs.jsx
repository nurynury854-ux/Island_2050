// The SDGs page: six tiles, and one panel below them with the details of the tile you clicked.
// Clicking the open tile again closes the panel.
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { SDGS } from '../game/sdgs.js';
import { POLICIES } from '../game/policies.js';
import { START_STATS, STAT_INFO } from '../game/constants.js';
import { useLang } from '../i18n/LanguageContext.jsx';
import './Content.css';

/** Does this policy lower the goal's score? Compares the score in 2026 with and without the policy's effects. */
function hurts(policy, sdg) {
  const stats = { ...START_STATS };
  for (const effects of [policy.instant, policy.onComplete, policy.perTurn]) {
    for (const [key, value] of Object.entries(effects ?? {})) if (key in stats) stats[key] += value;
  }
  return sdg.score(stats) < sdg.score(START_STATS);
}

export default function Sdgs() {
  const { t } = useLang();
  const [openId, setOpenId] = useState(SDGS[0].id); // null = everything closed
  const open = SDGS.find((s) => s.id === openId);

  return (
    <div className="content-page">
      <header className="container page-header sdgs-header">
        <span className="kicker">{t('The Sustainable Development Goals')}</span>
        <h1>{t('17 goals for the world. 6 for one island.')}</h1>
        <p>{t('Your island is scored on these six. Click one to see what moves it.')}</p>
      </header>

      <div className="container">
        <div className="sdg-tabs">
          {SDGS.map((sdg) => (
            <button
              key={sdg.id}
              type="button"
              className={`sdg-tab ${sdg.id === openId ? 'is-open' : ''}`}
              style={{ '--sdg': sdg.color }}
              aria-expanded={sdg.id === openId}
              aria-controls="sdg-panel"
              onClick={() => setOpenId(sdg.id === openId ? null : sdg.id)}
            >
              <span className="sdg-tab-top">
                <b>{sdg.number}</b>
                <span aria-hidden="true">{sdg.icon}</span>
              </span>
              <span className="sdg-tab-name">{t(sdg.name)}</span>
            </button>
          ))}
        </div>

        <div id="sdg-panel">
          <AnimatePresence mode="wait" initial={false}>
            {open && <SdgPanel key={open.id} sdg={open} />}
          </AnimatePresence>
        </div>

        <p className="sdgs-more">
          <a href="https://sdgs.un.org/goals" target="_blank" rel="noreferrer">
            {t('Read about all 17 goals at the United Nations ↗')}
          </a>
        </p>
      </div>
    </div>
  );
}

function SdgPanel({ sdg }) {
  const { t } = useLang();
  const helping = POLICIES.filter((p) => p.sdgs.includes(sdg.id));
  const hurting = POLICIES.filter((p) => !helping.includes(p) && hurts(p, sdg));

  return (
    <motion.section
      className="sdg-panel"
      style={{ '--sdg': sdg.color }}
      initial={{ opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.18 }}
    >
      <div>
        <h2>{t(sdg.name)}</h2>
        <p>{t(sdg.why)}</p>
        <h3>{t('What the score is made of')}</h3>
        {/* One bar, split by how much each stat counts */}
        <div className="sdg-recipe">
          {sdg.parts.map(({ stat, label, weight }) => (
            <div key={stat} style={{ flexGrow: weight }}>
              <span>
                {STAT_INFO[stat].icon} {t(label)}
              </span>
              <b>{weight}%</b>
            </div>
          ))}
        </div>
      </div>

      <div className="sdg-policies">
        <PolicyLinks title={t('👍 Policies that help')} policies={helping} kind="help" />
        {hurting.length > 0 && <PolicyLinks title={t('👎 Policies that hurt')} policies={hurting} kind="hurt" />}
      </div>
    </motion.section>
  );
}

/** A row of policies. Each one opens its entry on the Learn page. */
function PolicyLinks({ title, policies, kind }) {
  const { t } = useLang();
  return (
    <div>
      <h3>{title}</h3>
      <div className={`sdg-chips sdg-chips-${kind}`}>
        {policies.map((p) => (
          <Link key={p.id} to={`/learn#${p.id}`}>
            {p.icon} {t(p.name)}
          </Link>
        ))}
      </div>
    </div>
  );
}
