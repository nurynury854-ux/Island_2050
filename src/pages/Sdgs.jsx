import { Link } from 'react-router-dom';
import { SDGS } from '../game/sdgs.js';
import { POLICIES } from '../game/policies.js';
import { useLang } from '../i18n/LanguageContext.jsx';
import './Content.css';

// Makes every "SDG 8" in a sentence bold (works in both languages).
const boldSdgs = (text) => text.split(/(SDG \d+)/).map((part, i) => (i % 2 ? <b key={i}>{part}</b> : part));

export default function Sdgs() {
  const { t } = useLang();
  return (
    <div className="content-page">
      <header className="container page-header">
        <span className="kicker">{t('The Sustainable Development Goals')}</span>
        <h1>{t('17 goals for the world. 6 for one island.')}</h1>
        <p>
          {t(
            'In 2015, all 193 UN member states agreed on 17 Sustainable Development Goals: a shared plan to end poverty, protect the planet and improve lives by 2030. Island 2050 focuses on the six that an island’s government has to juggle every day.',
          )}
        </p>
      </header>

      <div className="container sdg-detail-list">
        {SDGS.map((sdg) => {
          const helpers = POLICIES.filter((p) => p.sdgs.includes(sdg.id));
          return (
            <article key={sdg.id} className="sdg-detail" style={{ '--sdg': sdg.color }}>
              <div className="sdg-detail-badge">
                <span>SDG</span>
                <b>{sdg.number}</b>
              </div>
              <div className="sdg-detail-body">
                <h2>{t(sdg.name)}</h2>
                <p>{t(sdg.why)}</p>
                <div className="sdg-detail-meta">
                  <div>
                    <h3>{t('How the game measures it')}</h3>
                    <p>{t(sdg.measuredBy)}</p>
                  </div>
                  <div>
                    <h3>{t('Policies that help')}</h3>
                    <p>
                      {helpers.map((p, i) => (
                        <span key={p.id}>
                          <Link to={`/learn#${p.id}`}>
                            {p.icon} {t(p.name)}
                          </Link>
                          {i < helpers.length - 1 ? t(', ') : ''}
                        </span>
                      ))}
                    </p>
                  </div>
                </div>
              </div>
            </article>
          );
        })}

        <div className="card sdg-tradeoffs">
          <h2>{t('Why you can’t max out everything')}</h2>
          <p>
            {boldSdgs(t(
              'The goals depend on each other, and sometimes they conflict. A chip fab helps SDG 8 (jobs) but drains water from SDG 6. A sea wall protects cities (SDG 11) but harms coastal life (SDG 14). Closing coal plants helps the climate (SDG 13) but costs workers their jobs. Real governments face exactly these tradeoffs, and that’s what the game is about.',
            ))}
          </p>
          <a href="https://sdgs.un.org/goals" target="_blank" rel="noreferrer">
            {t('Read about all 17 goals at the United Nations ↗')}
          </a>
        </div>
      </div>
    </div>
  );
}
