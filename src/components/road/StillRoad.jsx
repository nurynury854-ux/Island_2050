// The About page without the drive: for small screens, and for people who turned animations off in their
// computer settings. The same texts as on the road trip, one below the other.
import { Link } from 'react-router-dom';
import CitizenAvatar from '../CitizenAvatar.jsx';
import { roadDate } from './RoadSigns.jsx';
import { CREATOR, WHY, ENGINE, MILESTONES, TOOLS, SHOPFRONTS } from './route.js';
import { useLang } from '../../i18n/LanguageContext.jsx';
import './RoadTrip.css';

export default function StillRoad() {
  const { t, lang } = useLang();
  return (
    <div className="still-road">
      <header className="still-top">
        <h1>{t('Behind Island 2050')}</h1>
        <p>{t('A Web Programming final project about the UN Sustainable Development Goals.')}</p>
      </header>
      <div className="still-stops">
        <section className="still-creator">
          <CitizenAvatar id="advisor" mood="happy" size={88} showBadge={false} />
          <div>
            <h2>{t('The creator')}</h2>
            <p>{t(CREATOR)}</p>
          </div>
        </section>
        <section className="still-green">
          <h2>{t('Why I made this')}</h2>
          {WHY.map((text) => (
            <p key={text}>{t(text)}</p>
          ))}
        </section>
        <section className="still-dusk">
          <h2>{t('The road so far')}</h2>
          <ol>
            {MILESTONES.map((m) => (
              <li key={m.title}>
                <b>{roadDate(m.date, lang)}</b>
                <div>
                  <h3>{t(m.title)}</h3>
                  <p>{t(m.text)}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>
        <section className="still-night">
          <h2>{t('How it was built')}</h2>
          <ul>
            {TOOLS.map(([name, what], i) => (
              <li key={name}>
                <b style={{ color: SHOPFRONTS[i].neon }}>{name}</b> {t(what)}
              </li>
            ))}
          </ul>
          <h3>{t('Under the hood')}</h3>
          <p>{t(ENGINE)}</p>
        </section>
        <section className="still-finish">
          <p>{t('That was my road. Now it’s your turn to drive.')}</p>
          <Link to="/play/setup" className="btn btn-primary btn-lg">
            <span aria-hidden="true">▶</span> {t('Start playing')}
          </Link>
        </section>
      </div>
    </div>
  );
}
